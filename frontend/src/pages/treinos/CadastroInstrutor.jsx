import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Botao } from '../../components/ui/Botao';
import { api, mensagemErro } from '../../lib/api';

export default function CadastroInstrutor() {
  const [nome, definirNome] = useState('');
  const [email, definirEmail] = useState('');
  const convite = useMutation({
    mutationFn: async (renovar) => {
      const rota = renovar ? '/treinos/instrutores/renovar' : '/treinos/instrutores';
      const { data } = await api.post(rota, { nome, email });
      return new URL(`/ativar-instrutor#${data.convite}`, location.origin).href;
    },
  });

  return <>
    <h1>Instrutores</h1>
    <form className="card grid gap-4 mt-4" onSubmit={evento => {
      evento.preventDefault();
      const botao = evento.nativeEvent.submitter;
      convite.mutate(botao?.getAttribute('value') === 'renovar');
    }}>
      <label className="campo">Nome do instrutor
        <input value={nome} onChange={e => definirNome(e.target.value)} maxLength={120} />
      </label>
      <label className="campo">E-mail do instrutor
        <input required type="email" value={email} onChange={e => definirEmail(e.target.value)} maxLength={254} />
      </label>
      <div className="flex flex-wrap gap-2">
        <Botao type="submit" disabled={convite.isPending || !nome.trim()}>Cadastrar e gerar convite</Botao>
        <Botao type="submit" variante="secundario" value="renovar" disabled={convite.isPending}>Renovar convite pendente</Botao>
      </div>
      {convite.isError && <p role="alert">{mensagemErro(convite.error)}</p>}
      {convite.data && <label className="campo">
        Copie e compartilhe este link com o instrutor. Ele expira em 24 horas e só pode ser usado uma vez.
        <input readOnly value={convite.data} onFocus={e => e.currentTarget.select()} />
      </label>}
    </form>
  </>;
}
