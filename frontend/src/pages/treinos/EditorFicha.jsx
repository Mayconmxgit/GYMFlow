import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, mensagemErro } from '../../lib/api';
import { Botao } from '../../components/ui/Botao';
import { SecaoTreino } from './SecaoTreino';

const exercicioVazio = () => ({ nome: '', series: 3, repeticoes: '' });
const divisaoVazia = () => ({ nome: '', exercicios: [exercicioVazio()] });

export function EditorFicha({ aluno, inicial, voltar }) {
  const [ficha, definirFicha] = useState(inicial ?? { titulo: '', divisoes: [divisaoVazia()] });
  const [referencia, definirReferencia] = useState(() => JSON.stringify(ficha));
  const [divisaoAberta, abrirDivisao] = useState(0);
  const formulario = useRef(null);
  const focoAposAbrir = useRef(null);
  const alterada = JSON.stringify(ficha) !== referencia;
  const cache = useQueryClient();
  const salvar = useMutation({
    mutationFn: async () => (await api.put(`/treinos/alunos/${aluno.id}`, ficha)).data,
    onSuccess: (dados) => {
      void cache.invalidateQueries({ queryKey: ['treinos-alunos'] });
      cache.setQueryData(['ficha-treino', aluno.id], dados);
      definirFicha(dados);
      definirReferencia(JSON.stringify(dados));
    },
  });

  useEffect(() => {
    const foco = focoAposAbrir.current;
    if (!foco) return;
    focoAposAbrir.current = null;
    const campo = formulario.current?.querySelector(`[name="${foco.nome}"]`);
    campo?.focus();
    if (foco.validar) campo?.reportValidity();
  }, [divisaoAberta]);

  function editarDivisao(indice, atualizar) {
    definirFicha(atual => ({
      ...atual, divisoes: atual.divisoes.map((divisao, i) => i === indice ? atualizar(divisao) : divisao),
    }));
  }

  function editarExercicio(indice, posicao, dados) {
    editarDivisao(indice, divisao => ({
      ...divisao, exercicios: divisao.exercicios.map((exercicio, i) => i === posicao ? { ...exercicio, ...dados } : exercicio),
    }));
  }

  function moverExercicio(indice, posicao, deslocamento) {
    editarDivisao(indice, divisao => {
      const destino = posicao + deslocamento;
      if (destino < 0 || destino >= divisao.exercicios.length) return divisao;
      const exercicios = [...divisao.exercicios];
      [exercicios[posicao], exercicios[destino]] = [exercicios[destino], exercicios[posicao]];
      return { ...divisao, exercicios };
    });
  }

  function adicionarDivisao() {
    const indice = ficha.divisoes.length;
    focoAposAbrir.current = { nome: `treino-${indice}`, validar: false };
    definirFicha(atual => ({ ...atual, divisoes: [...atual.divisoes, divisaoVazia()] }));
    abrirDivisao(indice);
  }

  function removerDivisao(indice) {
    definirFicha(atual => ({ ...atual, divisoes: atual.divisoes.filter((_, i) => i !== indice) }));
    abrirDivisao(Math.min(indice, ficha.divisoes.length - 2));
  }

  function enviar(evento) {
    evento.preventDefault();
    const invalido = evento.currentTarget.querySelector('input:invalid');
    if (invalido) {
      const painel = invalido.closest('[data-divisao]');
      const indice = painel ? Number(painel.dataset.divisao) : null;
      if (indice !== null && indice !== divisaoAberta) {
        focoAposAbrir.current = { nome: invalido.name, validar: true };
        abrirDivisao(indice);
      } else {
        invalido.reportValidity();
      }
      return;
    }
    salvar.mutate();
  }

  return <form ref={formulario} noValidate className="grid gap-4 min-w-0" onSubmit={enviar}>
    <div className="flex flex-wrap items-center gap-3">
      <Botao variante="secundario" disabled={salvar.isPending} onClick={() => {
        if (!alterada || window.confirm('Sair sem salvar as alterações da ficha?')) voltar();
      }}>Voltar aos alunos</Botao>
      <h2 className="text-xl min-w-0 [overflow-wrap:anywhere]">{aluno.nome_completo}</h2>
    </div>
    <h3 className="text-xl">{inicial ? 'Editar ficha' : 'Criar ficha'}</h3>
    <fieldset className="grid gap-4 min-w-0" disabled={salvar.isPending}>
      <label className="campo">Título da ficha
        <input required maxLength={100} value={ficha.titulo} onChange={e => definirFicha({ ...ficha, titulo: e.target.value })} />
      </label>
      {ficha.divisoes.map((divisao, indice) => <SecaoTreino key={indice} titulo={divisao.nome.trim() || `Treino ${indice + 1}`}
        detalhe={`${divisao.exercicios.length} ${divisao.exercicios.length === 1 ? 'exercício' : 'exercícios'}`}
        aberta={divisaoAberta === indice} alternar={() => abrirDivisao(divisaoAberta === indice ? null : indice)}>
        <div data-divisao={indice} className="grid gap-4 mt-4">
          <label className="campo">Nome do treino {indice + 1}
            <input name={`treino-${indice}`} required maxLength={80} placeholder="Treino A — Pernas" value={divisao.nome}
              onChange={e => editarDivisao(indice, d => ({ ...d, nome: e.target.value }))} />
          </label>
          {divisao.exercicios.map((exercicio, posicao) => <fieldset
            className="grid gap-3 min-w-0 rounded-xl border border-[var(--borda)] px-3 pb-3 sm:grid-cols-3" key={posicao}>
            <legend className="px-1 font-semibold">Exercício {posicao + 1}</legend>
            <label className="campo min-w-0">Nome
              <input name={`nome-${indice}-${posicao}`} required maxLength={100} value={exercicio.nome}
                onChange={e => editarExercicio(indice, posicao, { nome: e.target.value })} />
            </label>
            <label className="campo min-w-0">Séries
              <input name={`series-${indice}-${posicao}`} required type="number" min={1} max={50} value={exercicio.series || ''}
                onChange={e => editarExercicio(indice, posicao, { series: Number(e.target.value) })} />
            </label>
            <label className="campo min-w-0">Repetições
              <input name={`repeticoes-${indice}-${posicao}`} required maxLength={30} placeholder="10–12" value={exercicio.repeticoes}
                onChange={e => editarExercicio(indice, posicao, { repeticoes: e.target.value })} />
            </label>
            {divisao.exercicios.length > 1 && <div className="flex flex-wrap gap-2 sm:col-span-3">
              <Botao variante="secundario" disabled={posicao === 0} aria-label={`Subir exercício ${posicao + 1}`}
                onClick={() => moverExercicio(indice, posicao, -1)}><ArrowUp size={16} aria-hidden="true" /> Subir</Botao>
              <Botao variante="secundario" disabled={posicao === divisao.exercicios.length - 1} aria-label={`Descer exercício ${posicao + 1}`}
                onClick={() => moverExercicio(indice, posicao, 1)}><ArrowDown size={16} aria-hidden="true" /> Descer</Botao>
              <Botao variante="secundario" onClick={() => editarDivisao(indice,
                d => ({ ...d, exercicios: d.exercicios.filter((_, i) => i !== posicao) }))}>Remover exercício</Botao>
            </div>}
          </fieldset>)}
          <div className="flex flex-wrap gap-2">
            <Botao variante="secundario" disabled={divisao.exercicios.length >= 20} onClick={() => editarDivisao(indice,
              d => ({ ...d, exercicios: [...d.exercicios, exercicioVazio()] }))}>Adicionar exercício</Botao>
            {ficha.divisoes.length > 1 && <Botao variante="secundario" onClick={() => removerDivisao(indice)}>Remover treino</Botao>}
          </div>
        </div>
      </SecaoTreino>)}
      <div className="flex flex-wrap gap-2">
        <Botao variante="secundario" disabled={ficha.divisoes.length >= 8} onClick={adicionarDivisao}>Adicionar treino</Botao>
        <Botao type="submit" carregando={salvar.isPending}>
          {salvar.isPending ? 'Salvando…' : inicial ? 'Salvar alterações' : 'Criar e atribuir ficha'}
        </Botao>
      </div>
    </fieldset>
    {salvar.isSuccess && !alterada && <p role="status">Ficha salva com sucesso.</p>}
    {salvar.isError && <p role="alert">{mensagemErro(salvar.error)}</p>}
  </form>;
}
