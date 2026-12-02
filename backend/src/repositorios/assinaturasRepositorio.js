
import { banco } from '../config/database.js';

export async function contratarPlano(usuarioId, planoId) {
  const [[registros]] = await banco.execute('CALL sp_contratar_plano(?, ?)', [usuarioId, planoId]);
  return registros[0];
}

export async function listarAssinaturas({ usuarioId, pagina, limite }) {
  const filtro = usuarioId ? 'WHERE a.usuario_id = ?' : '';
  const parametros = usuarioId ? [usuarioId] : [];
  const [registros] = await banco.execute(
    `SELECT a.id, a.usuario_id, a.plano_id, a.data_inicio, a.data_fim, a.criado_em,
      CASE WHEN a.status = 'ativa' AND a.data_fim < CURRENT_DATE() THEN 'vencida' ELSE a.status END AS status,
      p.nome AS plano_nome, u.nome_completo AS aluno_nome
    FROM assinaturas a JOIN planos p ON p.id = a.plano_id JOIN usuarios u ON u.id = a.usuario_id
    ${filtro} ORDER BY a.criado_em DESC, a.id DESC LIMIT ? OFFSET ?`,
    [...parametros, limite + 1, (pagina - 1) * limite],
  );
  return registros;
}

export async function buscarAssinaturaAtual(usuarioId) {
  const [[registro]] = await banco.execute(
    `SELECT a.id, a.usuario_id, a.plano_id, a.data_inicio, a.data_fim, a.status, p.nome AS plano_nome
     FROM assinaturas a JOIN planos p ON p.id = a.plano_id
     WHERE a.usuario_com_assinatura_ativa = ? AND CURRENT_DATE() BETWEEN a.data_inicio AND a.data_fim`,
    [usuarioId],
  );
  return registro ?? null;
}
