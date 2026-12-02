
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cadastro, id, plano } from '../src/servicos/validacao.js';

test('cadastro normaliza o e-mail e impede senha acima do limite do bcrypt', () => {
  const aluno = { nome_completo: ' Maria Silva ', email: ' MARIA@EXEMPLO.COM ', senha: 'ç'.repeat(36) };
  const resultado = cadastro.parse(aluno);
  assert.equal(resultado.email, 'maria@exemplo.com');
  assert.equal(resultado.nome_completo, 'Maria Silva');
  assert.equal(cadastro.safeParse({ ...aluno, senha: aluno.senha + 'x' }).success, false);
  assert.equal(cadastro.safeParse({ ...aluno, papel: 'admin' }).success, false);
});

test('preço aceita dois decimais e rejeita fração de centavo', () => {
  const dados = { nome: 'Plano teste', descricao: 'Descrição do plano', duracao_meses: 3 };
  assert.equal(plano.safeParse({ ...dados, valor_mensal: 99999999.99 }).success, true);
  assert.equal(plano.safeParse({ ...dados, valor_mensal: 10.001 }).success, false);
  assert.equal(plano.safeParse({ ...dados, valor_mensal: -1 }).success, false);
});

test('UUID v4 maiúsculo é aceito e normalizado para consulta no MySQL', () => {
  assert.equal(id.parse('B899FA84-08F3-4D23-9AEC-9CF90DA32960'), 'b899fa84-08f3-4d23-9aec-9cf90da32960');
  assert.equal(id.safeParse('B899FA84-08F3-1D23-9AEC-9CF90DA32960').success, false);
});
