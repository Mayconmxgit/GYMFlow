
import * as repositorio from '../repositorios/planosRepositorio.js';
import { ErroHttp } from '../servicos/erroHttp.js';
import { id, plano, statusPlano } from '../servicos/validacao.js';

export async function listar(req, res) {
  res.json(await repositorio.listarPlanos(req.usuario?.papel === 'admin'));
}

export async function criar(req, res) {
  res.status(201).json(await repositorio.inserirPlano(plano.parse(req.body)));
}

export async function editar(req, res) {
  const atualizado = await repositorio.atualizarPlano(id.parse(req.params.id), plano.parse(req.body));
  if (!atualizado) throw new ErroHttp(404, 'Plano não encontrado.');
  res.json(atualizado);
}

export async function alterarStatus(req, res) {
  const { ativo } = statusPlano.parse(req.body);
  const atualizado = await repositorio.atualizarStatusPlano(id.parse(req.params.id), ativo);
  if (!atualizado) throw new ErroHttp(404, 'Plano não encontrado.');
  res.json(atualizado);
}
