
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';
const chaveToken = 'gymflow.token';
export const eventoSessaoExpirada = 'gymflow:sessao-expirada';

export const apiPublica = axios.create({ baseURL, timeout: 10000 });
export const api = axios.create({ baseURL, timeout: 10000 });

export function lerToken() {
  return sessionStorage.getItem(chaveToken);
}

export function salvarToken(token: string | null) {
  if (token) sessionStorage.setItem(chaveToken, token);
  else sessionStorage.removeItem(chaveToken);
}

api.interceptors.request.use((config) => {
  const token = lerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

interface ErroApi {
  mensagem?: string;
  campos?: { campo: string; mensagem: string }[];
}

api.interceptors.response.use(undefined, (erro: unknown) => {
  if (axios.isAxiosError<ErroApi>(erro) && erro.response?.status === 401
      && erro.config?.headers.Authorization === `Bearer ${lerToken()}`) {
    window.dispatchEvent(new Event(eventoSessaoExpirada));
  }
  return Promise.reject(erro);
});

export function mensagemErro(erro: unknown) {
  if (axios.isAxiosError<ErroApi>(erro)) {
    const resposta = erro.response?.data;
    if (resposta?.campos?.length) {
      return resposta.campos.map(({ mensagem }) => mensagem).join(' ');
    }
    if (resposta?.mensagem) return resposta.mensagem;
    if (!erro.response) return 'Não foi possível conectar à GymFlow. Tente novamente.';
  }
  return 'Não foi possível concluir a operação.';
}
