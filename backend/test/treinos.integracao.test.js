import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';

test('convite de instrutor, permissões e ficha ativa por aluno', {
  skip: process.env.GYMFLOW_TESTE_INTEGRACAO !== '1',
}, async (t) => {
  const { app } = await import('../src/app.js');
  const { banco } = await import('../src/config/database.js');
  const servidor = app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const origem = `http://127.0.0.1:${servidor.address().port}/api`;
  const emails = ['instrutor', 'aluno', 'outro'].map(tipo => `${tipo}.${randomUUID()}@gymflow.test`);
  const [emailInstrutor, emailAluno, emailOutro] = emails;
  const senha = 'SenhaTeste@123';
  t.after(async () => {
    try {
      await banco.execute('DELETE FROM fichas_treino WHERE aluno_id IN (SELECT id FROM usuarios WHERE email IN (?, ?))',
        [emailAluno, emailOutro]);
      await banco.execute('DELETE FROM usuarios WHERE email IN (?, ?, ?)', emails);
    } finally {
      await Promise.all([new Promise(resolve => servidor.close(resolve)), banco.end()]);
    }
  });

  async function chamar(rota, status, { metodo = 'GET', token, dados } = {}) {
    const resposta = await fetch(origem + rota, {
      method: metodo,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(dados && { 'Content-Type': 'application/json' }),
      },
      body: dados ? JSON.stringify(dados) : undefined,
    });
    assert.equal(resposta.status, status, `${metodo} ${rota}`);
    return status !== 204 ? resposta.json() : undefined;
  }

  const { token: admin } = await chamar('/auth/login', 200, {
    metodo: 'POST', dados: { email: 'admin@gymflow.com', senha: 'Admin@123' },
  });
  const cadastrar = (email) => chamar('/auth/cadastro', 201, {
    metodo: 'POST', dados: { nome_completo: 'Aluno de teste', email, senha },
  });
  const aluno = await cadastrar(emailAluno);
  const outro = await cadastrar(emailOutro);
  const cadastro = { nome: 'Instrutor de teste', email: emailInstrutor };
  await chamar('/treinos/instrutores', 403, { metodo: 'POST', token: aluno.token, dados: cadastro });
  const primeiro = await chamar('/treinos/instrutores', 201, { metodo: 'POST', token: admin, dados: cadastro });
  const novo = await chamar('/treinos/instrutores/renovar', 200, { metodo: 'POST', token: admin, dados: cadastro });
  const ativar = (convite, status) => chamar('/treinos/ativar-instrutor', status, { metodo: 'POST', dados: { convite, senha } });
  await ativar(primeiro.convite, 400);
  await ativar(novo.convite, 204);
  await ativar(novo.convite, 400);
  const instrutor = await chamar('/auth/login', 200, { metodo: 'POST', dados: { email: emailInstrutor, senha } });
  assert.equal(instrutor.usuario.papel, 'instrutor');
  await chamar('/admin/dashboard', 403, { token: instrutor.token });
  const alunos = await chamar(`/treinos/alunos?busca=${encodeURIComponent(emailAluno)}`, 200, { token: instrutor.token });
  assert.equal(alunos.itens[0].id, aluno.usuario.id);
  assert.equal(alunos.itens[0].tem_ficha, false);
  const rota = `/treinos/alunos/${aluno.usuario.id}`;
  const exercicio = { nome: 'Agachamento', series: 3, repeticoes: '10–12' };
  const ficha = { titulo: 'Ficha inicial', divisoes: [{ nome: 'Treino A', exercicios: [exercicio] }] };
  await chamar(rota, 403, { metodo: 'PUT', token: aluno.token, dados: ficha });
  await chamar(rota, 403, { token: outro.token });
  await chamar(rota, 200, { metodo: 'PUT', token: instrutor.token, dados: ficha });
  const comFicha = await chamar(`/treinos/alunos?busca=${encodeURIComponent(emailAluno)}`, 200, { token: instrutor.token });
  assert.equal(comFicha.itens[0].tem_ficha, true);
  assert.deepEqual(await chamar('/treinos/meu', 200, { token: aluno.token }), ficha);
  assert.equal(await chamar('/treinos/meu', 200, { token: outro.token }), null);
  const atualizada = { ...ficha, titulo: 'Ficha atualizada' };
  await chamar(rota, 200, { metodo: 'PUT', token: admin, dados: atualizada });
  assert.deepEqual(await chamar('/treinos/meu', 200, { token: aluno.token }), atualizada);
  const [[{ total }]] = await banco.execute('SELECT COUNT(*) AS total FROM fichas_treino WHERE aluno_id = ?', [aluno.usuario.id]);
  assert.equal(total, 1);
});
