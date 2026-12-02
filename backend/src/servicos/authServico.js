
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { ambiente } from '../config/ambiente.js';
import { buscarCredenciais, inserirAluno } from '../repositorios/usuariosRepositorio.js';
import { ErroHttp } from './erroHttp.js';

const emissor = 'gymflow-api';
const audiencia = 'gymflow-web';
// Mantém o custo de bcrypt também quando o e-mail não existe.
const hashDeComparacao = '$2b$12$mqT6MuwFw8RkV//xM2E4WuGFnTnhkFvbKHQeeMuI8BD7rT0qxhJJe';

function emitirSessao(usuario) {
  const token = jwt.sign({ papel: usuario.papel }, ambiente.JWT_SEGREDO, {
    algorithm: 'HS256', subject: usuario.id, issuer: emissor, audience: audiencia, expiresIn: '2h',
  });
  return { token, usuario };
}

export function verificarToken(token) {
  return jwt.verify(token, ambiente.JWT_SEGREDO, {
    algorithms: ['HS256'], issuer: emissor, audience: audiencia,
  });
}

export async function cadastrarAluno({ nome_completo, email, senha }) {
  const senha_hash = await bcrypt.hash(senha, 12);
  try {
    return emitirSessao(await inserirAluno({ nome_completo, email, senha_hash }));
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') throw new ErroHttp(409, 'Não foi possível usar este e-mail no cadastro.');
    throw erro;
  }
}

export async function autenticarAlunoOuAdmin({ email, senha }) {
  const credenciais = await buscarCredenciais(email);
  const valida = await bcrypt.compare(senha, credenciais?.senha_hash ?? hashDeComparacao);
  if (!credenciais?.ativo || !valida) throw new ErroHttp(401, 'E-mail ou senha inválidos.');
  const { id, nome_completo, papel } = credenciais;
  return emitirSessao({ id, nome_completo, email: credenciais.email, papel });
}
