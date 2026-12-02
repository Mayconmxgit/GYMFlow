
import * as repositorio from '../repositorios/checkinsRepositorio.js';
import { paginacao, respostaPaginada } from '../servicos/validacao.js';

export async function registrar(req, res) {
  res.status(201).json(await repositorio.registrarCheckin(req.usuario.id));
}

export async function listarMeus(req, res) {
  const filtros = { ...paginacao.parse(req.query), usuarioId: req.usuario.id };
  const [registros, hoje, total] = await Promise.all([
    repositorio.listarCheckins(filtros),
    repositorio.buscarCheckinHoje(filtros.usuarioId),
    repositorio.contarCheckinsAluno(filtros.usuarioId),
  ]);
  res.json({ ...respostaPaginada(registros, filtros), hoje, total });
}

export async function listarTodos(req, res) {
  const filtros = paginacao.parse(req.query);
  res.json(respostaPaginada(await repositorio.listarCheckins(filtros), filtros));
}
