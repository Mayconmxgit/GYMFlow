
import { useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { CabecalhoPagina } from '../../components/ui/CabecalhoPagina';
import { Card } from '../../components/ui/Card';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { Paginacao } from '../../components/ui/Paginacao';
import { useAssinaturas } from '../../hooks/useAssinaturas';
import { formatarData } from '../../lib/formatacao';

const rotulos = { ativa: 'Ativa', vencida: 'Vencida', cancelada: 'Cancelada' } as const;

export function GerenciarAssinaturas() {
  const [pagina, mudar] = useState(1);
  const consulta = useAssinaturas(pagina);

  return <>
    <CabecalhoPagina titulo="Assinaturas" descricao="Consulte o plano, a vigência e o status das assinaturas." />
    <Card className="painel-registros">
      {consulta.isPending && <FeedbackEstado tipo="carregando" />}
      {consulta.isError && <FeedbackEstado tipo="erro" erro={consulta.error} tentar={() => void consulta.refetch()} />}
      {consulta.data && <>
        {consulta.data.itens.length ? <div className="tabela-rolagem">
          <table aria-label="Assinaturas dos alunos">
            <thead><tr><th scope="col">Aluno</th><th scope="col">Plano</th><th scope="col">Início</th><th scope="col">Vencimento</th><th scope="col">Status</th></tr></thead>
            <tbody>{consulta.data.itens.map((assinatura) => <tr key={assinatura.id}>
              <td>{assinatura.aluno_nome}</td><td>{assinatura.plano_nome}</td><td>{formatarData(assinatura.data_inicio)}</td>
              <td>{formatarData(assinatura.data_fim)}</td>
              <td><Badge tom={assinatura.status === 'ativa' ? 'positivo' : assinatura.status === 'vencida' ? 'alerta' : 'neutro'}>
                {rotulos[assinatura.status]}
              </Badge></td>
            </tr>)}</tbody>
          </table>
        </div> : <FeedbackEstado tipo="vazio" mensagem="Nenhuma assinatura registrada." />}
        <Paginacao pagina={pagina} temProxima={consulta.data.tem_proxima} carregando={consulta.isFetching} mudar={mudar} />
      </>}
    </Card>
  </>;
}
