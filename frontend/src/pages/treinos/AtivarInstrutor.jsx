import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Botao } from '../../components/ui/Botao';
import { apiPublica, mensagemErro } from '../../lib/api';

export default function AtivarInstrutor() {
  const [convite] = useState(() => location.hash.slice(1));
  const [senha, definirSenha] = useState('');
  const [confirmacao, definirConfirmacao] = useState('');
  const ativacao = useMutation({
    mutationFn: () => apiPublica.post('/treinos/ativar-instrutor', { convite, senha }),
    onSuccess: () => history.replaceState(history.state, '', location.pathname + location.search),
  });
  return <section className="largura-publica card grid gap-4 mt-6">
    <h1>Ativar conta de instrutor</h1>
    {ativacao.isSuccess ? <p role="status">Conta ativada. <Link to="/login">Entrar no GymFlow</Link></p>
      : !/^[a-f0-9]{64}$/.test(convite) ? <p role="alert">Abra o link de convite enviado pelo administrador.</p>
      : <form className="grid gap-4" onSubmit={e => {
        e.preventDefault();
        if (senha === confirmacao) ativacao.mutate();
      }}>
        <label className="campo">Nova senha
          <input required type="password" autoComplete="new-password" minLength={8} value={senha} onChange={e => definirSenha(e.target.value)} />
        </label>
        <label className="campo">Confirme a senha
          <input required type="password" autoComplete="new-password" minLength={8} value={confirmacao} onChange={e => definirConfirmacao(e.target.value)} />
        </label>
        {confirmacao && senha !== confirmacao && <p role="alert">As senhas precisam ser iguais.</p>}
        {ativacao.isError && <p role="alert">{mensagemErro(ativacao.error)}</p>}
        <Botao type="submit" disabled={ativacao.isPending || senha !== confirmacao}>Ativar conta</Botao>
      </form>}
  </section>;
}
