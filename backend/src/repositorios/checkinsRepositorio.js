
import { banco } from '../config/database.js';

export async function registrarCheckin(usuarioId) {
  const [[registros]] = await banco.execute('CALL sp_registrar_checkin(?)', [usuarioId]);
  return registros[0];
}

export async function listarCheckins({ usuarioId, pagina, limite }) {
  const filtro = usuarioId ? 'WHERE c.usuario_id = ?' : '';
  const parametros = usuarioId ? [usuarioId] : [];
  const [registros] = await banco.execute(
    `SELECT c.id, c.usuario_id, c.assinatura_id, c.data_hora_entrada, c.data_entrada, u.nome_completo AS aluno_nome
     FROM checkins c JOIN usuarios u ON u.id = c.usuario_id
     ${filtro} ORDER BY c.data_hora_entrada DESC, c.id DESC LIMIT ? OFFSET ?`,
    [...parametros, limite + 1, (pagina - 1) * limite],
  );
  return registros;
}

export async function buscarCheckinHoje(usuarioId) {
  const [[registro]] = await banco.execute(
    `SELECT id, usuario_id, assinatura_id, data_hora_entrada, data_entrada
     FROM checkins WHERE usuario_id = ? AND data_entrada = CURRENT_DATE()`, [usuarioId],
  );
  return registro ?? null;
}

export async function contarCheckinsAluno(usuarioId) {
  const [[{ total }]] = await banco.execute('SELECT COUNT(*) AS total FROM checkins WHERE usuario_id = ?', [usuarioId]);
  return total;
}
