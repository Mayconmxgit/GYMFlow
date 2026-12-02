
import { ZodError } from 'zod';
import { ErroHttp } from '../servicos/erroHttp.js';

export function tratamentoErrosMiddleware(erro, req, res, proximo) {
  if (res.headersSent) return proximo(erro);
  if (erro instanceof ErroHttp) return res.status(erro.status).json({ mensagem: erro.message });
  if (erro instanceof ZodError) {
    const campos = erro.issues.map(({ path, message }) => ({ campo: path.join('.'), mensagem: message }));
    return res.status(400).json({ mensagem: 'Confira os dados informados.', campos });
  }
  if (erro.sqlState === '45000') {
    return res.status(erro.errno === 30003 ? 403 : 400).json({ mensagem: erro.sqlMessage });
  }
  if (erro.type === 'entity.parse.failed') return res.status(400).json({ mensagem: 'JSON inválido.' });
  if (erro.type === 'entity.too.large') return res.status(413).json({ mensagem: 'Dados acima do limite permitido.' });
  if (erro.type === 'charset.unsupported' || erro.type === 'encoding.unsupported') {
    return res.status(415).json({ mensagem: 'Formato de requisição incompatível.' });
  }
  console.error('Falha na API GymFlow', { metodo: req.method, codigo: erro.code ?? erro.name });
  return res.status(500).json({ mensagem: 'Não foi possível concluir a operação.' });
}
