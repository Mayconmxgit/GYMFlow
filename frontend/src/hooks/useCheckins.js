
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, mensagemErro } from '../lib/api';

export function useMeusCheckins(pagina = 1) {
  return useQuery({
    queryKey: ['checkins', 'meus', pagina],
    queryFn: async ({ signal }) => (
      await api.get('/checkins/meus', { signal, params: { pagina } })
    ).data,
    placeholderData: keepPreviousData,
  });
}

export function useCheckins(pagina) {
  return useQuery({
    queryKey: ['checkins', 'admin', pagina],
    queryFn: async ({ signal }) => (await api.get('/checkins', { signal, params: { pagina } })).data,
    placeholderData: keepPreviousData,
  });
}

export function useRegistrarCheckin() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: () => api.post('/checkins'),
    onSuccess: () => toast.success('Check-in registrado.'),
    onError: (erro) => toast.error(mensagemErro(erro)),
    onSettled: async () => {
      await cache.invalidateQueries({ queryKey: ['checkins'] });
    },
  });
}
