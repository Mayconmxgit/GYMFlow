import { createHash, randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { banco } from '../config/database.js';
import { autenticar } from '../middlewares/autenticacaoMiddleware.js';
import { autorizarPerfil } from '../middlewares/perfilMiddleware.js';
import { ErroHttp } from '../servicos/erroHttp.js';

const texto = (max) => z.string().trim().min(1).max(max);
const cadastro = z.object({ nome: texto(120), email: z.string().trim().max(254).email().transform(e => e.toLowerCase()) });
const ativacao = z.object({
  convite: z.string().regex(/^[a-f0-9]{64}$/),
  senha: z.string().min(8).refine(s => Buffer.byteLength(s, 'utf8') <= 72, 'A senha deve ter até 72 bytes.'),
});
const ficha = z.object({
  titulo: texto(100),
  divisoes: z.array(z.object({
    nome: texto(80),
    exercicios: z.array(z.object({ nome: texto(100), series: z.number().int().min(1).max(50), repeticoes: texto(30) })).min(1).max(20),
  })).min(1).max(8),
});
const hash = (valor) => createHash('sha256').update(valor).digest('hex');
const equipe = autorizarPerfil('admin', 'instrutor');

async function consultarFicha(id) {
  const [[registro]] = await banco.execute(
    'SELECT titulo, divisoes FROM fichas_treino WHERE aluno_id = ?', [id],
  );
  return registro ?? null;
}

export const treinosRotas = Router();
treinosRotas.post('/ativar-instrutor', rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { mensagem: 'Muitas tentativas. Tente novamente mais tarde.' },
}), async (req, res) => {
  const { convite, senha } = ativacao.parse(req.body);
  const senhaHash = await bcrypt.hash(senha, 12);
  const [resultado] = await banco.execute(
    `UPDATE usuarios SET senha_hash = ?, ativo = TRUE, convite_hash = NULL, convite_expira_em = NULL
     WHERE convite_hash = ? AND convite_expira_em > CURRENT_TIMESTAMP AND papel = 'instrutor' AND ativo = FALSE`,
    [senhaHash, hash(convite)],
  );
  if (!resultado.affectedRows) throw new ErroHttp(400, 'Convite inválido, expirado ou já utilizado.');
  res.status(204).end();
});

treinosRotas.use(autenticar);
treinosRotas.get('/meu', autorizarPerfil('aluno'), async (req, res) => {
  res.json(await consultarFicha(req.usuario.id));
});

treinosRotas.post('/instrutores', autorizarPerfil('admin'), async (req, res) => {
  const { nome, email } = cadastro.parse(req.body);
  const convite = randomBytes(32).toString('hex');
  const senhaInicial = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
  try {
    await banco.execute(
      `INSERT INTO usuarios (id, nome_completo, email, papel, senha_hash, ativo, convite_hash, convite_expira_em)
       VALUES (?, ?, ?, 'instrutor', ?, FALSE, ?, CURRENT_TIMESTAMP + INTERVAL 24 HOUR)`,
      [randomUUID(), nome, email, senhaInicial, hash(convite)],
    );
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') throw new ErroHttp(409, 'Já existe uma conta com esse e-mail.');
    throw erro;
  }
  res.set('Cache-Control', 'no-store').status(201).json({ convite });
});

treinosRotas.post('/instrutores/renovar', autorizarPerfil('admin'), async (req, res) => {
  const { email } = cadastro.pick({ email: true }).parse(req.body);
  const convite = randomBytes(32).toString('hex');
  const [resultado] = await banco.execute(
    `UPDATE usuarios SET convite_hash = ?, convite_expira_em = CURRENT_TIMESTAMP + INTERVAL 24 HOUR
     WHERE email = ? AND papel = 'instrutor' AND ativo = FALSE AND convite_hash IS NOT NULL`,
    [hash(convite), email],
  );
  if (!resultado.affectedRows) throw new ErroHttp(404, 'Nenhum convite pendente para esse e-mail.');
  res.json({ convite });
});

treinosRotas.get('/alunos', equipe, async (req, res) => {
  const { busca, pagina } = z.object({
    busca: z.string().trim().max(120).default(''),
    pagina: z.coerce.number().int().min(1).max(100000).default(1),
  }).parse(req.query);
  const [itens] = await banco.execute(
    `SELECT u.id, u.nome_completo, u.email,
            EXISTS(SELECT 1 FROM fichas_treino f WHERE f.aluno_id = u.id) AS tem_ficha
     FROM usuarios u
     WHERE u.papel = 'aluno' AND (LOCATE(?, u.nome_completo) OR LOCATE(?, u.email))
     ORDER BY u.nome_completo, u.id LIMIT 21 OFFSET ?`, [busca, busca, (pagina - 1) * 20],
  );
  res.json({ itens: itens.slice(0, 20).map(item => ({ ...item, tem_ficha: Boolean(item.tem_ficha) })), tem_proxima: itens.length > 20 });
});

treinosRotas.get('/alunos/:id', equipe, async (req, res) => {
  res.json(await consultarFicha(z.uuid().parse(req.params.id)));
});

treinosRotas.put('/alunos/:id', equipe, async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  const dados = ficha.parse(req.body);
  const [resultado] = await banco.execute(
    `INSERT INTO fichas_treino (aluno_id, autor_id, titulo, divisoes)
     SELECT id, ?, ?, ? FROM usuarios WHERE id = ? AND papel = 'aluno'
     ON DUPLICATE KEY UPDATE autor_id = ?, titulo = ?, divisoes = ?`,
    [req.usuario.id, dados.titulo, JSON.stringify(dados.divisoes), id,
      req.usuario.id, dados.titulo, JSON.stringify(dados.divisoes)],
  );
  if (!resultado.affectedRows) {
    const [[aluno]] = await banco.execute("SELECT id FROM usuarios WHERE id = ? AND papel = 'aluno'", [id]);
    if (!aluno) throw new ErroHttp(404, 'Aluno não encontrado.');
  }
  res.json(dados);
});
