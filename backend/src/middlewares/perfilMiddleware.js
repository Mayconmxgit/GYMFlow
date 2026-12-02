
import { ErroHttp } from '../servicos/erroHttp.js';

export function autorizarPerfil(...papeisPermitidos) {
  return (req, _res, proximo) => {
    if (!req.usuario) throw new ErroHttp(401, 'Entre para continuar.');
    if (!papeisPermitidos.includes(req.usuario.papel)) throw new ErroHttp(403, 'Acesso restrito a outro perfil.');
    proximo();
  };
}
