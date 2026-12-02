
import { randomUUID } from 'node:crypto';
import { banco } from '../config/database.js';

const colunas = 'id, nome, descricao, valor_mensal, duracao_meses, ativo, criado_em';

export async function listarPlanos(incluirInativos) {
  const [planos] = await banco.execute(
    `SELECT ${colunas} FROM planos WHERE (? = TRUE OR ativo = TRUE)
     ORDER BY duracao_meses, valor_mensal, nome`, [incluirInativos],
  );
  return planos;
}

async function gravarPlano(id, sql, parametros) {
  const conexao = await banco.getConnection();
  try {
    await conexao.beginTransaction();
    await conexao.execute(sql, parametros);
    const [[plano]] = await conexao.execute(`SELECT ${colunas} FROM planos WHERE id = ?`, [id]);
    await conexao.commit();
    return plano;
  } catch (erro) {
    try {
      await conexao.rollback();
    } catch (erroRollback) {
      console.error('Falha ao reverter a gravação do plano.', erroRollback.code);
      conexao.destroy();
    }
    throw erro;
  } finally {
    conexao.release();
  }
}

export function inserirPlano({ nome, descricao, valor_mensal, duracao_meses }) {
  const id = randomUUID();
  return gravarPlano(
    id,
    'INSERT INTO planos (id, nome, descricao, valor_mensal, duracao_meses) VALUES (?, ?, ?, ?, ?)',
    [id, nome, descricao, valor_mensal, duracao_meses],
  );
}

export function atualizarPlano(id, { nome, descricao, valor_mensal, duracao_meses }) {
  return gravarPlano(
    id,
    'UPDATE planos SET nome = ?, descricao = ?, valor_mensal = ?, duracao_meses = ? WHERE id = ?',
    [nome, descricao, valor_mensal, duracao_meses, id],
  );
}

export function atualizarStatusPlano(id, ativo) {
  return gravarPlano(id, 'UPDATE planos SET ativo = ? WHERE id = ?', [ativo, id]);
}
