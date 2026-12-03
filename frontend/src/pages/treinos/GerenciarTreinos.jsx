import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Botao } from '../../components/ui/Botao';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { EditorFicha } from './EditorFicha';

export default function GerenciarTreinos() {
  const [busca, definirBusca] = useState('');
  const [pagina, definirPagina] = useState(1);
  const [aluno, selecionar] = useState(null);
  const alunos = useQuery({
    queryKey: ['treinos-alunos', busca, pagina],
    queryFn: async ({ signal }) => (await api.get('/treinos/alunos', {
      signal, params: { busca, pagina },
    })).data,
  });
  const ficha = useQuery({
    queryKey: ['ficha-treino', aluno?.id],
    enabled: aluno !== null,
    queryFn: async ({ signal }) => (await api.get(`/treinos/alunos/${aluno?.id}`, { signal })).data,
  });
  return <>
    <h1 className="text-2xl">Fichas de treino</h1>
    {!aluno && <section className="card grid gap-4 mt-4">
      <label className="campo">Buscar aluno por nome ou e-mail
        <input value={busca} maxLength={120} onChange={e => { definirBusca(e.target.value); definirPagina(1); }} />
      </label>
      {alunos.isPending && <FeedbackEstado tipo="carregando" />}
      {alunos.isError && <FeedbackEstado tipo="erro" erro={alunos.error} tentar={() => void alunos.refetch()} />}
      {alunos.data?.itens.length === 0 && <FeedbackEstado tipo="vazio" mensagem="Nenhum aluno encontrado." />}
      {alunos.data?.itens.map(item => <div className="flex flex-wrap gap-3 items-center justify-between" key={item.id}>
        <div><strong>{item.nome_completo}</strong><div className="break-all">{item.email}</div></div>
        <Botao variante={item.tem_ficha ? 'secundario' : 'primario'} onClick={() => selecionar(item)}>
          {item.tem_ficha ? 'Editar ficha' : 'Criar ficha'}
        </Botao>
      </div>)}
      {(pagina > 1 || alunos.data?.tem_proxima) && <div className="flex flex-wrap gap-2">
        <Botao variante="secundario" disabled={pagina === 1} onClick={() => definirPagina(p => p - 1)}>Anterior</Botao>
        <Botao variante="secundario" disabled={!alunos.data?.tem_proxima} onClick={() => definirPagina(p => p + 1)}>Próxima</Botao>
      </div>}
    </section>}
    {aluno && <section className="grid gap-4 mt-4">
      {ficha.data === undefined && <>
        <div className="flex flex-wrap gap-3 items-center">
          <Botao variante="secundario" onClick={() => selecionar(null)}>Voltar aos alunos</Botao>
          <h2>{aluno.nome_completo}</h2>
        </div>
        {ficha.isPending && <FeedbackEstado tipo="carregando" />}
        {ficha.isError && <FeedbackEstado tipo="erro" erro={ficha.error} tentar={() => void ficha.refetch()} />}
      </>}
      {ficha.data !== undefined && <EditorFicha key={aluno.id} aluno={aluno} inicial={ficha.data} voltar={() => selecionar(null)} />}
    </section>}
  </>;
}
