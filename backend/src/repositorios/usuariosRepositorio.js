
import { randomUUID } from 'node:crypto';
import { banco } from '../config/database.js';

const camposPublicos = 'id, nome_completo, email, papel';

export async function buscarCredenciais(email) {
  const [[usuario]] = await banco.execute(
    `SELECT ${camposPublicos}, senha_hash, ativo FROM usuarios WHERE email = ?`, [email],
  );
  return usuario;
}

export async function buscarUsuarioAtivo(id) {
  const [[usuario]] = await banco.execute(
    `SELECT ${camposPublicos} FROM usuarios WHERE id = ? AND ativo = TRUE`, [id],
  );
  return usuario;
}

export async function inserirAluno({ nome_completo, email, senha_hash }) {
  const id = randomUUID();
  await banco.execute(
    'INSERT INTO usuarios (id, nome_completo, email, senha_hash) VALUES (?, ?, ?, ?)',
    [id, nome_completo, email, senha_hash],
  );
  return { id, nome_completo, email, papel: 'aluno' };
}
