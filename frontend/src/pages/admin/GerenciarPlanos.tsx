
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CardPlano } from '../../components/dominio/CardPlano';
import { FormularioPlanoModal } from '../../components/dominio/FormularioPlanoModal';
import { Botao } from '../../components/ui/Botao';
import { CabecalhoPagina } from '../../components/ui/CabecalhoPagina';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { Modal } from '../../components/ui/Modal';
import { useGerenciarPlanos, usePlanos } from '../../hooks/usePlanos';
import type { Plano } from '../../lib/tipos';

export function GerenciarPlanos() {
  const consulta = usePlanos(true);
  const { salvar, alterarStatus } = useGerenciarPlanos();
  const [edicao, definirEdicao] = useState<Plano | null | undefined>(undefined);
  const [confirmacao, definirConfirmacao] = useState<Plano | null>(null);

  return <>
    <CabecalhoPagina titulo="Planos" descricao="Crie, edite e controle os planos disponíveis para contratação."
      acao={<Botao onClick={() => definirEdicao(null)}><Plus size={18} />Novo plano</Botao>} />
    {consulta.isPending && <FeedbackEstado tipo="carregando" />}
    {consulta.isError && <FeedbackEstado tipo="erro" erro={consulta.error} tentar={() => void consulta.refetch()} />}
    {consulta.data && (consulta.data.length
      ? <div className="grade-planos">{consulta.data.map((plano) => <CardPlano key={plano.id} plano={plano} acao={{
        tipo: 'admin',
        editar: () => definirEdicao(plano),
        alterarStatus: () => definirConfirmacao(plano),
        carregando: alterarStatus.isPending,
      }} />)}</div>
      : <FeedbackEstado tipo="vazio" mensagem="Crie o primeiro plano da academia." />)}
    {edicao !== undefined && <FormularioPlanoModal plano={edicao} carregando={salvar.isPending}
      fechar={() => definirEdicao(undefined)} salvar={async (dados) => {
        await salvar.mutateAsync({ id: edicao?.id, dados });
        definirEdicao(undefined);
      }} />}
    {confirmacao && <Modal titulo={`${confirmacao.ativo ? 'Inativar' : 'Ativar'} ${confirmacao.nome}`}
      fechar={() => definirConfirmacao(null)} bloqueado={alterarStatus.isPending}>
      <p className="texto-modal">{confirmacao.ativo
        ? 'O plano sairá do catálogo. As assinaturas em vigor mantêm sua validade.'
        : 'O plano voltará ao catálogo e poderá ser contratado.'}</p>
      <div className="modal-acoes">
        <Botao variante="secundario" disabled={alterarStatus.isPending} onClick={() => definirConfirmacao(null)}>Cancelar</Botao>
        <Botao variante={confirmacao.ativo ? 'perigo' : 'primario'} carregando={alterarStatus.isPending}
          onClick={() => alterarStatus.mutate({ id: confirmacao.id, ativo: !confirmacao.ativo }, {
            onSuccess: () => definirConfirmacao(null),
          })}>{confirmacao.ativo ? 'Inativar plano' : 'Ativar plano'}</Botao>
      </div>
    </Modal>}
  </>;
}
