
import { banco } from '../config/database.js';

export async function obterDashboard() {
  const [linhas] = await banco.execute(`
    WITH RECURSIVE dias AS (
      SELECT DATE_SUB(CURRENT_DATE(), INTERVAL 6 DAY) AS dia
      UNION ALL SELECT DATE_ADD(dia, INTERVAL 1 DAY) FROM dias WHERE dia < CURRENT_DATE()
    ),
    resumo AS (SELECT
      (SELECT COUNT(*) FROM usuarios WHERE papel = 'aluno' AND ativo = TRUE) AS alunos_ativos,
      (SELECT COUNT(*) FROM assinaturas WHERE status = 'ativa'
        AND data_fim >= CURRENT_DATE() AND data_inicio <= CURRENT_DATE()) AS assinaturas_ativas,
      (SELECT COUNT(*) FROM planos WHERE ativo = TRUE) AS planos_ativos
    )
    SELECT resumo.*, DATE_FORMAT(dias.dia, '%Y-%m-%d') AS data,
      (SELECT COUNT(*) FROM checkins WHERE data_entrada = dias.dia) AS total
    FROM dias CROSS JOIN resumo ORDER BY dias.dia`);
  const { alunos_ativos, assinaturas_ativas, planos_ativos } = linhas[0];
  return {
    alunos_ativos,
    assinaturas_ativas,
    planos_ativos,
    checkins_hoje: linhas.at(-1).total,
    checkins_por_dia: linhas.map(({ data, total }) => ({ data, total })),
  };
}
