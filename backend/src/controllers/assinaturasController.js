
import * as repositorio from '../repositorios/assinaturasRepositorio.js';
import { contratacao, paginacao, respostaPaginada } from '../servicos/validacao.js';

export async function contratar(req, res) {
  const { plano_id } = contratacao.parse(req.body);
  res.status(201).json(await repositorio.contratarPlano(req.usuario.id, plano_id));
}

export async function listarMinhas(req, res) {
  const filtros = { ...paginacao.parse(req.query), usuarioId: req.usuario.id };
  const [registros, atual] = await Promise.all([
    repositorio.listarAssinaturas(filtros), repositorio.buscarAssinaturaAtual(filtros.usuarioId),
  ]);
  res.json({ ...respostaPaginada(registros, filtros), atual });
}

export async function listarTodas(req, res) {
  const filtros = paginacao.parse(req.query);
  res.json(respostaPaginada(await repositorio.listarAssinaturas(filtros), filtros));
}
