
import { autenticarAlunoOuAdmin, cadastrarAluno } from '../servicos/authServico.js';
import { cadastro, login } from '../servicos/validacao.js';

export async function cadastrar(req, res) {
  res.status(201).json(await cadastrarAluno(cadastro.parse(req.body)));
}

export async function entrar(req, res) {
  res.json(await autenticarAlunoOuAdmin(login.parse(req.body)));
}
