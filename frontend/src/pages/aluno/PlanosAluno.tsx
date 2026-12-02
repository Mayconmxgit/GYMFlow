
import { useState } from 'react';
import { CardPlano } from '../../components/dominio/CardPlano';
import { Botao } from '../../components/ui/Botao';
import { CabecalhoPagina } from '../../components/ui/CabecalhoPagina';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { Modal } from '../../components/ui/Modal';
import { useContratarPlano, useMinhaAssinatura } from '../../hooks/useAssinaturas';
import { usePlanos } from '../../hooks/usePlanos';
import { mensagemErro } from '../../lib/api';
import { formatarDuracao, formatarMoeda } from '../../lib/formatacao';
import type { Plano } from '../../lib/tipos';

export function PlanosAluno() {
  const consulta = usePlanos();
  const assinatura = useMinhaAssinatura();
  const contratar = useContratarPlano();
  const [selecionado, selecionar] = useState<Plano | null>(null);

  return <>
    <CabecalhoPagina titulo="Planos" descricao="Escolha a vigência da sua próxima assinatura." />
    {(consulta.isPending || assinatura.isPending) && <FeedbackEstado tipo="carregando" />}
    {consulta.isError && <FeedbackEstado tipo="erro" erro={consulta.error} tentar={() => void consulta.refetch()} />}
    {assinatura.isError && <FeedbackEstado tipo="erro" erro={assinatura.error} tentar={() => void assinatura.refetch()} />}
    {consulta.data && assinatura.isSuccess && (consulta.data.length
      ? <div className="grade-planos">{consulta.data.map((plano) => <CardPlano key={plano.id} plano={plano} acao={{
        tipo: 'aluno', atual: assinatura.data.atual?.plano_id === plano.id, carregando: contratar.isPending,
        contratar: () => { contratar.reset(); selecionar(plano); },
      }} />)}</div>
      : <FeedbackEstado tipo="vazio" mensagem="Nenhum plano está disponível para contratação." />)}
    {selecionado && <Modal titulo={`Contratar ${selecionado.nome}`} fechar={() => selecionar(null)} bloqueado={contratar.isPending}>
      <p className="texto-modal">{formatarMoeda(selecionado.valor_mensal)} por mês, durante {formatarDuracao(selecionado.duracao_meses)}.</p>
      {assinatura.data?.atual && <p className="texto-modal">Sua assinatura atual será encerrada e a nova começa hoje.</p>}
      {contratar.isError && <p className="erro-formulario" role="alert">{mensagemErro(contratar.error)}</p>}
      <div className="modal-acoes">
        <Botao variante="secundario" disabled={contratar.isPending} onClick={() => selecionar(null)}>Cancelar</Botao>
        <Botao carregando={contratar.isPending} onClick={() => contratar.mutate(selecionado.id, { onSuccess: () => selecionar(null) })}>
          Confirmar contratação
        </Botao>
      </div>
    </Modal>}
  </>;
}
