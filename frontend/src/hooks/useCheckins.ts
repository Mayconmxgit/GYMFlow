
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, mensagemErro } from '../lib/api';
import type { Checkin, Paginado } from '../lib/tipos';

export function useMeusCheckins(pagina = 1) {
  return useQuery({
    queryKey: ['checkins', 'meus', pagina],
    queryFn: async ({ signal }) => (
      await api.get<Paginado<Checkin> & { hoje: Checkin | null; total: number }>('/checkins/meus', { signal, params: { pagina } })
    ).data,
    placeholderData: keepPreviousData,
  });
}

export function useCheckins(pagina: number) {
  return useQuery({
    queryKey: ['checkins', 'admin', pagina],
    queryFn: async ({ signal }) => (await api.get<Paginado<Checkin>>('/checkins', { signal, params: { pagina } })).data,
    placeholderData: keepPreviousData,
  });
}

export function useRegistrarCheckin() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<Checkin>('/checkins'),
    onSuccess: () => toast.success('Check-in registrado.'),
    onError: (erro) => toast.error(mensagemErro(erro)),
    onSettled: async () => {
      await cache.invalidateQueries({ queryKey: ['checkins'] });
    },
  });
}
