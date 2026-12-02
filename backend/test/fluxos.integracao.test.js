
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test('API, perfis e integridade no MySQL', { skip: process.env.GYMFLOW_TESTE_INTEGRACAO !== '1' }, async (t) => {
  const [{ app }, { banco }, { ambiente }, { default: jwt }, { default: bcrypt }] = await Promise.all([
    import('../src/app.js'), import('../src/config/database.js'), import('../src/config/ambiente.js'),
    import('jsonwebtoken'), import('bcrypt'),
  ]);
  const servidor = app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const origem = `http://127.0.0.1:${servidor.address().port}/api`;
  const email = `teste.${randomUUID()}@gymflow.test`;
  const senha = 'Teste@123';
  let alunoId;
  let planoId;

  t.after(async () => {
    try {
      if (alunoId) {
        await banco.execute('DELETE FROM checkins WHERE usuario_id = ?', [alunoId]);
        await banco.execute('DELETE FROM assinaturas WHERE usuario_id = ?', [alunoId]);
        await banco.execute('DELETE FROM usuarios WHERE id = ?', [alunoId]);
      }
      if (planoId) {
        await banco.execute('DELETE FROM logs_auditoria WHERE registro_id = ?', [planoId]);
        await banco.execute('DELETE FROM planos WHERE id = ?', [planoId]);
      }
    } finally {
      await Promise.all([new Promise((aceitar) => servidor.close(aceitar)), banco.end()]);
    }
  });

  async function chamar(caminho, { metodo = 'GET', token, dados, status = 200 } = {}) {
    const resposta = await fetch(origem + caminho, {
      method: metodo,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(dados && { 'Content-Type': 'application/json' }),
      },
      body: dados ? JSON.stringify(dados) : undefined,
    });
    const corpo = await resposta.json();
    if (status !== null) assert.equal(resposta.status, status, `${metodo} ${caminho}: ${JSON.stringify(corpo)}`);
    return { status: resposta.status, corpo };
  }

  await chamar('/health');
  const credenciais = { email, senha, nome_completo: 'Aluno de integração' };
  await chamar('/auth/cadastro', { metodo: 'POST', dados: { ...credenciais, papel: 'admin' }, status: 400 });
  const { corpo: aluno } = await chamar('/auth/cadastro', { metodo: 'POST', dados: credenciais, status: 201 });
  alunoId = aluno.usuario.id;
  assert.match(alunoId, uuidV4);
  assert.equal(aluno.usuario.papel, 'aluno');
  assert.equal(aluno.usuario.senha_hash, undefined);
  const [[{ senha_hash }]] = await banco.execute('SELECT senha_hash FROM usuarios WHERE id = ?', [alunoId]);
  assert.equal(bcrypt.getRounds(senha_hash), 12);
  await chamar('/auth/cadastro', { metodo: 'POST', dados: credenciais, status: 409 });
  await chamar('/auth/login', { metodo: 'POST', dados: { email, senha: 'incorreta' }, status: 401 });
  const { corpo: acesso } = await chamar('/auth/login', { metodo: 'POST', dados: { email: email.toUpperCase(), senha } });
  const tokenAluno = acesso.token;
  const { corpo: admin } = await chamar('/auth/login', { metodo: 'POST', dados: { email: 'admin@gymflow.com', senha: 'Admin@123' } });
  const tokenAdmin = admin.token;

  await chamar('/usuarios/me', { status: 401 });
  const expirado = jwt.sign({ papel: 'aluno' }, ambiente.JWT_SEGREDO, {
    subject: alunoId, issuer: 'gymflow-api', audience: 'gymflow-web', expiresIn: -1,
  });
  await chamar('/usuarios/me', { token: expirado, status: 401 });
  assert.equal((await chamar('/usuarios/me', { token: tokenAluno })).corpo.id, alunoId);
  await chamar('/admin/dashboard', { token: tokenAluno, status: 403 });
  await chamar('/assinaturas/minha', { token: tokenAdmin, status: 403 });
  await chamar('/checkins', { metodo: 'POST', token: tokenAluno, status: 403 });

  const dadosPlano = { nome: 'Plano de integração', descricao: 'Plano criado pelo teste.', valor_mensal: 50, duracao_meses: 3 };
  await chamar('/planos', { metodo: 'POST', token: tokenAluno, dados: dadosPlano, status: 403 });
  const { corpo: plano } = await chamar('/planos', { metodo: 'POST', token: tokenAdmin, dados: dadosPlano, status: 201 });
  planoId = plano.id;
  assert.match(planoId, uuidV4);
  await chamar(`/planos/${planoId}`, {
    metodo: 'PUT', token: tokenAdmin, dados: { ...dadosPlano, valor_mensal: 55.90 },
  });

  const contratar = (status) => chamar('/assinaturas/contratar', {
    metodo: 'POST', token: tokenAluno, dados: { plano_id: planoId }, status,
  });

  const { corpo: primeira } = await contratar(201);
  const { corpo: segunda } = await contratar(201);
  assert.match(segunda.id, uuidV4);
  assert.notEqual(primeira.id, segunda.id);
  const [[{ vencimento }]] = await banco.execute('SELECT DATE_ADD(CURRENT_DATE(), INTERVAL 3 MONTH) AS vencimento');
  assert.equal(segunda.data_fim, vencimento);
  const { corpo: minhas } = await chamar('/assinaturas/minha', { token: tokenAluno });
  assert.equal(minhas.atual.id, segunda.id);
  assert.equal(minhas.itens.find(({ id }) => id === primeira.id).status, 'cancelada');
  await assert.rejects(banco.execute('DELETE FROM usuarios WHERE id = ?', [alunoId]), { sqlState: '45000' });
  await assert.rejects(
    banco.execute('INSERT INTO checkins (id, usuario_id, assinatura_id, data_entrada) VALUES (?, ?, ?, CURRENT_DATE())',
      [randomUUID(), alunoId, primeira.id]),
    { sqlState: '45000' },
  );

  await chamar(`/planos/${planoId}/status`, { metodo: 'PATCH', token: tokenAdmin, dados: { ativo: false } });
  const listagemPublica = (await chamar('/planos')).corpo;
  assert.ok(!listagemPublica.some(({ id }) => id === planoId));
  const listagemAdmin = (await chamar('/planos', { token: tokenAdmin })).corpo;
  assert.equal(listagemAdmin.find(({ id }) => id === planoId).ativo, 0);
  await contratar(400);
  assert.equal((await chamar('/assinaturas/minha', { token: tokenAluno })).corpo.atual.id, segunda.id);

  const tentativas = await Promise.all(Array.from({ length: 3 }, () =>
    chamar('/checkins', { metodo: 'POST', token: tokenAluno, status: null })));
  assert.deepEqual(tentativas.map(({ status }) => status).sort(), [201, 400, 400]);
  const { corpo: checkins } = await chamar('/checkins/meus', { token: tokenAluno });
  assert.equal(checkins.total, 1);
  assert.equal(checkins.itens.length, 1);
  assert.equal(checkins.hoje.id, checkins.itens[0].id);
  assert.match(checkins.hoje.id, uuidV4);

  const relatorio = await chamar('/checkins?limite=1', { token: tokenAdmin });
  assert.equal(relatorio.corpo.itens.length, 1);
  const assinaturas = await chamar('/assinaturas?limite=1', { token: tokenAdmin });
  assert.equal(assinaturas.corpo.tem_proxima, true);
  const dashboard = (await chamar('/admin/dashboard', { token: tokenAdmin })).corpo;
  assert.equal(dashboard.checkins_por_dia.length, 7);
  assert.ok(dashboard.checkins_hoje >= 1);

  const [auditoria] = await banco.execute('SELECT dados_anteriores, dados_novos FROM logs_auditoria WHERE registro_id = ? ORDER BY id', [planoId]);
  assert.equal(auditoria.length, 2);
  assert.equal(auditoria[0].dados_novos.valor_mensal, 55.9);
  assert.equal(auditoria[1].dados_novos.ativo, 0);
});
