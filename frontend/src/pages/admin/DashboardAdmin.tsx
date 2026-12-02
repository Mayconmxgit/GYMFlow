
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, CreditCard, Layers3, ScanLine, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CabecalhoPagina } from '../../components/ui/CabecalhoPagina';
import { Card } from '../../components/ui/Card';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { api } from '../../lib/api';
import { formatarData, formatarDataCurta } from '../../lib/formatacao';
import type { DashboardAdminDados } from '../../lib/tipos';

const metricas = [
  { campo: 'alunos_ativos', nome: 'Alunos ativos', icone: UsersRound },
  { campo: 'assinaturas_ativas', nome: 'Assinaturas vigentes', icone: CreditCard },
  { campo: 'planos_ativos', nome: 'Planos ativos', icone: Layers3 },
  { campo: 'checkins_hoje', nome: 'Check-ins hoje', icone: ScanLine },
] as const;

function GraficoCheckins({ dias }: { dias: DashboardAdminDados['checkins_por_dia'] }) {
  const maximo = Math.max(1, ...dias.map(({ total }) => total));
  return <ul className="grafico" aria-label="Check-ins nos últimos sete dias">
    {dias.map(({ data, total }) => <li key={data} aria-label={`${formatarData(data)}, ${total} ${total === 1 ? 'check-in' : 'check-ins'}`}>
      <div className="grafico-coluna" aria-hidden="true">
        <div className="grafico-barra" style={{ height: `${total / maximo * 94}%` }}>
          {total > 0 && <span>{total}</span>}
        </div>
      </div>
      <time dateTime={data}>{formatarDataCurta(data)}</time>
    </li>)}
  </ul>;
}

export function DashboardAdmin() {
  const consulta = useQuery({
    queryKey: ['dashboard-admin'],
    queryFn: async ({ signal }) => (await api.get<DashboardAdminDados>('/admin/dashboard', { signal })).data,
  });
  const dados = consulta.data;

  return <>
    <CabecalhoPagina titulo="Visão geral" descricao="Acompanhe a operação da academia e a frequência dos alunos." />
    {consulta.isPending && <FeedbackEstado tipo="carregando" mensagem="Carregando indicadores…" />}
    {consulta.isError && <FeedbackEstado tipo="erro" erro={consulta.error} tentar={() => void consulta.refetch()} />}
    {dados && <>
      <div className="grade-metricas">
        {metricas.map(({ campo, nome, icone: Icone }) => <Card className="metrica" key={campo}>
          <span className="icone-bloco"><Icone size={21} aria-hidden="true" /></span>
          <h2>{nome}</h2><strong>{dados[campo].toLocaleString('pt-BR')}</strong>
        </Card>)}
      </div>
      <Card className="painel-grafico">
        <div className="titulo-secao"><div><h2>Frequência na academia</h2><p>Check-ins dos últimos 7 dias</p></div>
          <Link to="/admin/checkins">Ver registros <ArrowUpRight size={17} /></Link></div>
        <GraficoCheckins dias={dados.checkins_por_dia} />
      </Card>
    </>}
  </>;
}
