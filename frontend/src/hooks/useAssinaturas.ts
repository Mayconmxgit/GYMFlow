
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, mensagemErro } from '../lib/api';
import type { Assinatura, Paginado } from '../lib/tipos';

export function useMinhaAssinatura() {
  return useQuery({
    queryKey: ['assinaturas', 'minha'],
    queryFn: async ({ signal }) => (await api.get<Paginado<Assinatura> & { atual: Assinatura | null }>('/assinaturas/minha', { signal })).data,
  });
}

export function useAssinaturas(pagina: number) {
  return useQuery({
    queryKey: ['assinaturas', 'admin', pagina],
    queryFn: async ({ signal }) => (await api.get<Paginado<Assinatura>>('/assinaturas', { signal, params: { pagina } })).data,
    placeholderData: keepPreviousData,
  });
}

export function useContratarPlano() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (plano_id: string) => api.post('/assinaturas/contratar', { plano_id }),
    onSuccess: async () => {
      toast.success('Plano contratado.');
      await cache.invalidateQueries({ queryKey: ['assinaturas'] });
    },
    onError: (erro) => toast.error(mensagemErro(erro)),
  });
}
