
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAuth } from '../../contexts/AuthContext';
import { apiPublica, mensagemErro } from '../../lib/api';
import type { Sessao } from '../../lib/tipos';
import { inicioPorPapel } from '../../routes/destinos';
import { Botao } from '../ui/Botao';
import { Input } from '../ui/Input';

function esquemaAcesso(cadastro: boolean) {
  return z.object({
    nome_completo: cadastro
      ? z.string().trim().min(2, 'Informe seu nome completo.').max(120, 'Use até 120 caracteres.')
      : z.string().optional(),
    email: z.string().trim().max(254).pipe(z.email('Informe um e-mail válido.')),
    senha: z.string().min(cadastro ? 8 : 1, cadastro ? 'Use pelo menos 8 caracteres.' : 'Informe sua senha.')
      .refine((senha) => new TextEncoder().encode(senha).length <= 72, 'A senha deve ter até 72 bytes.'),
  });
}

export function FormularioAcesso({ cadastro = false }: { cadastro?: boolean }) {
  const { login } = useAuth();
  const navegar = useNavigate();
  const [mostrarSenha, definirMostrarSenha] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaAcesso(cadastro)),
  });

  const enviar = handleSubmit(async ({ nome_completo, email, senha }) => {
    try {
      const dados = cadastro ? { nome_completo, email, senha } : { email, senha };
      const { data } = await apiPublica.post<Sessao>(cadastro ? '/auth/cadastro' : '/auth/login', dados);
      login(data);
      toast.success(cadastro ? 'Conta criada.' : 'Sessão iniciada.');
      navegar(inicioPorPapel[data.usuario.papel], { replace: true });
    } catch (erro) {
      setError('root', { message: mensagemErro(erro) });
    }
  });

  return <section className="card acesso-card">
    <h1>{cadastro ? 'Crie sua conta' : 'Entre na GymFlow'}</h1>
    <p>{cadastro ? 'Escolha seu plano e registre suas idas à academia.' : 'Acesse seu painel para continuar.'}</p>
    <form className="formulario" onSubmit={enviar} noValidate>
      {cadastro && <Input rotulo="Nome completo" autoComplete="name" required maxLength={120}
        erro={errors.nome_completo?.message} {...register('nome_completo')} />}
      <Input rotulo="E-mail" type="email" autoComplete="email" required maxLength={254}
        erro={errors.email?.message} {...register('email')} />
      <div className="campo-senha">
        <Input rotulo="Senha" type={mostrarSenha ? 'text' : 'password'} autoComplete={cadastro ? 'new-password' : 'current-password'}
          required erro={errors.senha?.message} {...register('senha')} />
        <Botao className="alternar-senha" variante="discreto" onClick={() => definirMostrarSenha(!mostrarSenha)}
          aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}>
          {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
        </Botao>
      </div>
      {errors.root?.message && <p className="erro-formulario" role="alert">{errors.root.message}</p>}
      <Botao type="submit" carregando={isSubmitting}>{cadastro ? 'Criar conta' : 'Entrar'} <ArrowRight size={17} /></Botao>
    </form>
    <div className="alternativa-acesso">
      {cadastro ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
      <Link to={cadastro ? '/login' : '/cadastro'}>{cadastro ? 'Entrar' : 'Criar conta'}</Link>
    </div>
  </section>;
}
