
import { useState } from 'react';
import { TabelaCheckins } from '../../components/dominio/TabelaCheckins';
import { CabecalhoPagina } from '../../components/ui/CabecalhoPagina';
import { Card } from '../../components/ui/Card';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { Paginacao } from '../../components/ui/Paginacao';
import { useMeusCheckins } from '../../hooks/useCheckins';

export function HistoricoCheckins() {
  const [pagina, mudar] = useState(1);
  const consulta = useMeusCheckins(pagina);

  return <>
    <CabecalhoPagina titulo="Meus check-ins" descricao="Consulte o histórico das suas entradas na academia." />
    <Card className="painel-registros">
      {consulta.isPending && <FeedbackEstado tipo="carregando" />}
      {consulta.isError && <FeedbackEstado tipo="erro" erro={consulta.error} tentar={() => void consulta.refetch()} />}
      {consulta.data && <>
        {consulta.data.itens.length ? <TabelaCheckins checkins={consulta.data.itens} />
          : <FeedbackEstado tipo="vazio" mensagem="Nenhum check-in registrado." />}
        <Paginacao pagina={pagina} temProxima={consulta.data.tem_proxima} carregando={consulta.isFetching} mudar={mudar} />
      </>}
    </Card>
  </>;
}
