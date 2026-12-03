
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, mensagemErro } from '../lib/api';

export function useMinhaAssinatura() {
  return useQuery({
    queryKey: ['assinaturas', 'minha'],
    queryFn: async ({ signal }) => (await api.get('/assinaturas/minha', { signal })).data,
  });
}

export function useAssinaturas(pagina) {
  return useQuery({
    queryKey: ['assinaturas', 'admin', pagina],
    queryFn: async ({ signal }) => (await api.get('/assinaturas', { signal, params: { pagina } })).data,
    placeholderData: keepPreviousData,
  });
}

export function useContratarPlano() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (plano_id) => api.post('/assinaturas/contratar', { plano_id }),
    onSuccess: async () => {
      toast.success('Plano contratado.');
      await cache.invalidateQueries({ queryKey: ['assinaturas'] });
    },
    onError: (erro) => toast.error(mensagemErro(erro)),
  });
}
