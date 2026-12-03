import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { SecaoTreino } from './SecaoTreino';

export default function MeuTreino() {
  const ficha = useQuery({
    queryKey: ['meu-treino'],
    queryFn: async ({ signal }) => (await api.get('/treinos/meu', { signal })).data,
  });
  const [aberta, definirAberta] = useState(0);
  const divisaoAberta = ficha.data && aberta !== null && aberta >= ficha.data.divisoes.length ? 0 : aberta;

  return <>
    <h1 className="text-2xl">Meu treino</h1>
    {ficha.isPending && <FeedbackEstado tipo="carregando" />}
    {ficha.isError && <FeedbackEstado tipo="erro" erro={ficha.error} tentar={() => void ficha.refetch()} />}
    {ficha.data === null && <FeedbackEstado tipo="vazio" mensagem="Sua ficha ainda não foi atribuída." />}
    {ficha.data && <div className="grid gap-4 mt-4 min-w-0">
      <h2 className="text-3xl [overflow-wrap:anywhere]">{ficha.data.titulo}</h2>
      {ficha.data.divisoes.map((divisao, indice) => <SecaoTreino key={indice} titulo={divisao.nome}
        detalhe={`${divisao.exercicios.length} ${divisao.exercicios.length === 1 ? 'exercício' : 'exercícios'}`}
        aberta={divisaoAberta === indice} alternar={() => definirAberta(divisaoAberta === indice ? null : indice)}>
        <ol className="grid gap-3 mt-4">
          {divisao.exercicios.map((exercicio, posicao) => <li key={posicao}
            className="min-w-0 rounded-xl border border-[var(--borda)] bg-[var(--fundo)] p-4">
            <h4 className="font-semibold [overflow-wrap:anywhere]">{exercicio.nome}</h4>
            <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 mt-3">
              <div><dt className="text-sm text-[var(--suave)]">Séries</dt><dd className="font-semibold">{exercicio.series}</dd></div>
              <div><dt className="text-sm text-[var(--suave)]">Repetições</dt>
                <dd className="font-semibold [overflow-wrap:anywhere]">{exercicio.repeticoes}</dd></div>
            </dl>
          </li>)}
        </ol>
      </SecaoTreino>)}
    </div>}
  </>;
}
