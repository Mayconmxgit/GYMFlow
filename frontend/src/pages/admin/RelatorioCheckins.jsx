
import { useState } from 'react';
import { TabelaCheckins } from '../../components/dominio/TabelaCheckins';
import { CabecalhoPagina } from '../../components/ui/CabecalhoPagina';
import { Card } from '../../components/ui/Card';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { Paginacao } from '../../components/ui/Paginacao';
import { useCheckins } from '../../hooks/useCheckins';

export function RelatorioCheckins() {
  const [pagina, mudar] = useState(1);
  const consulta = useCheckins(pagina);

  return <>
    <CabecalhoPagina titulo="Check-ins" descricao="Consulte os registros de entrada dos alunos." />
    <Card className="painel-registros">
      {consulta.isPending && <FeedbackEstado tipo="carregando" />}
      {consulta.isError && <FeedbackEstado tipo="erro" erro={consulta.error} tentar={() => void consulta.refetch()} />}
      {consulta.data && <>
        {consulta.data.itens.length ? <TabelaCheckins checkins={consulta.data.itens} exibirAluno />
          : <FeedbackEstado tipo="vazio" mensagem="Nenhuma entrada registrada." />}
        <Paginacao pagina={pagina} temProxima={consulta.data.tem_proxima} carregando={consulta.isFetching} mudar={mudar} />
      </>}
    </Card>
  </>;
}
