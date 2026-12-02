
import { ArrowRight, CalendarCheck2, CreditCard, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TabelaCheckins } from '../../components/dominio/TabelaCheckins';
import { Badge } from '../../components/ui/Badge';
import { Botao } from '../../components/ui/Botao';
import { CabecalhoPagina } from '../../components/ui/CabecalhoPagina';
import { Card } from '../../components/ui/Card';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { useAuth } from '../../contexts/AuthContext';
import { useMinhaAssinatura } from '../../hooks/useAssinaturas';
import { useMeusCheckins, useRegistrarCheckin } from '../../hooks/useCheckins';
import { formatarData, formatarHora } from '../../lib/formatacao';

export function DashboardAluno() {
  const { usuario } = useAuth();
  const assinatura = useMinhaAssinatura();
  const checkins = useMeusCheckins();
  const registrar = useRegistrarCheckin();
  const atual = assinatura.data?.atual;
  const hoje = checkins.data?.hoje;
  const dadosProntos = assinatura.isSuccess && checkins.isSuccess;

  return <>
    <CabecalhoPagina titulo={`Olá, ${usuario?.nome_completo.split(' ')[0] ?? 'aluno'}`}
      descricao="Acompanhe seu plano e registre suas visitas à academia." />
    <section className="faixa-aluno">
      <div>
        <span className="icone-bloco"><ScanLine size={23} aria-hidden="true" /></span>
        <h2>{hoje ? 'Check-in de hoje confirmado' : 'Check-in de hoje'}</h2>
        <p>{hoje ? `Entrada registrada às ${formatarHora(hoje.data_hora_entrada)}.`
          : 'Registre sua entrada quando chegar à academia.'}</p>
      </div>
      {dadosProntos && (atual || hoje
        ? <Botao carregando={registrar.isPending} disabled={Boolean(hoje)} onClick={() => registrar.mutate()}>
          <CalendarCheck2 size={18} aria-hidden="true" />{hoje ? 'Entrada registrada' : 'Registrar check-in'}
        </Botao>
        : <Link className="botao botao-primario" to="/aluno/planos">Escolher um plano <ArrowRight size={18} /></Link>)}
    </section>
    <div className="grade-aluno">
      <Card className="cartao-resumo">
        <span className="icone-bloco"><CreditCard size={20} /></span>
        <h2>Meu plano</h2>
        {assinatura.isPending && <FeedbackEstado tipo="carregando" />}
        {assinatura.isError && <FeedbackEstado tipo="erro" erro={assinatura.error} tentar={() => void assinatura.refetch()} />}
        {atual && <><div className="linha-resumo"><strong>{atual.plano_nome}</strong><Badge tom="positivo">Ativa</Badge></div>
          <p>Válido até {formatarData(atual.data_fim)}</p></>}
        {assinatura.isSuccess && !atual && <p>Você ainda não tem uma assinatura vigente.</p>}
      </Card>
      <Card className="cartao-resumo">
        <span className="icone-bloco"><CalendarCheck2 size={20} /></span>
        <h2>Check-ins registrados</h2>
        {checkins.isSuccess && <strong className="numero-resumo">{checkins.data.total}</strong>}
        {checkins.isPending && <FeedbackEstado tipo="carregando" />}
        {checkins.isError && <FeedbackEstado tipo="erro" erro={checkins.error} tentar={() => void checkins.refetch()} />}
      </Card>
    </div>
    <Card className="painel-registros">
      <div className="titulo-secao"><h2>Atividade recente</h2><Link to="/aluno/checkins">Ver histórico <ArrowRight size={15} /></Link></div>
      {checkins.isSuccess && (checkins.data.itens.length
        ? <TabelaCheckins checkins={checkins.data.itens.slice(0, 5)} />
        : <FeedbackEstado tipo="vazio" mensagem="Seus check-ins vão aparecer aqui." />)}
      {checkins.isPending && <FeedbackEstado tipo="carregando" />}
    </Card>
  </>;
}
