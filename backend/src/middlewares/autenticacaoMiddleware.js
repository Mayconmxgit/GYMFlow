
import { buscarUsuarioAtivo } from '../repositorios/usuariosRepositorio.js';
import { verificarToken } from '../servicos/authServico.js';
import { ErroHttp } from '../servicos/erroHttp.js';
import { id } from '../servicos/validacao.js';

export async function autenticar(req, _res, proximo) {
  const token = /^Bearer ([\w.-]+)$/i.exec(req.get('Authorization') ?? '')?.[1];
  if (!token) throw new ErroHttp(401, 'Entre para continuar.');
  let dados;
  try {
    dados = verificarToken(token);
  } catch {
    throw new ErroHttp(401, 'Sessão inválida ou expirada.');
  }
  if (!id.safeParse(dados.sub).success || !Number.isFinite(dados.exp)) {
    throw new ErroHttp(401, 'Sessão inválida ou expirada.');
  }
  const usuario = await buscarUsuarioAtivo(dados.sub);
  if (!usuario || usuario.papel !== dados.papel) throw new ErroHttp(401, 'Sessão inválida ou expirada.');
  req.usuario = usuario;
  proximo();
}

export function autenticarSeInformado(req, res, proximo) {
  return req.get('Authorization') ? autenticar(req, res, proximo) : proximo();
}
