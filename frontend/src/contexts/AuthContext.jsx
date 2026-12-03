
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, eventoSessaoExpirada, lerToken, salvarToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const cache = useQueryClient();
  const [token, definirToken] = useState(lerToken);
  const [usuario, definirUsuario] = useState(null);
  const [carregando, definirCarregando] = useState(Boolean(token));
  const [erroSessao, definirErroSessao] = useState(null);
  const [tentativa, definirTentativa] = useState(0);

  const logout = useCallback(() => {
    salvarToken(null);
    definirToken(null);
    definirUsuario(null);
    definirErroSessao(null);
    definirCarregando(false);
    cache.clear();
  }, [cache]);

  useEffect(() => {
    window.addEventListener(eventoSessaoExpirada, logout);
    return () => window.removeEventListener(eventoSessaoExpirada, logout);
  }, [logout]);

  useEffect(() => {
    if (!token) return;
    const requisicao = new AbortController();
    api.get('/usuarios/me', { signal: requisicao.signal })
      .then(({ data }) => {
        if (!requisicao.signal.aborted && token === lerToken()) definirUsuario(data);
      })
      .catch((erro) => {
        if (!requisicao.signal.aborted && token === lerToken()) definirErroSessao(erro);
      })
      .finally(() => {
        if (!requisicao.signal.aborted && token === lerToken()) definirCarregando(false);
      });
    return () => requisicao.abort();
  }, [token, tentativa]);

  function login(sessao) {
    cache.clear();
    salvarToken(sessao.token);
    definirToken(sessao.token);
    definirUsuario(sessao.usuario);
    definirCarregando(false);
    definirErroSessao(null);
  }

  function recarregar() {
    definirErroSessao(null);
    definirCarregando(true);
    definirTentativa((anterior) => anterior + 1);
  }

  return <AuthContext.Provider value={{ usuario, carregando, erroSessao, recarregar, login, logout }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('AuthProvider ausente.');
  return contexto;
}
