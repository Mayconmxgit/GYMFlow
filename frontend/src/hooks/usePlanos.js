
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, apiPublica, mensagemErro } from '../lib/api';

export function usePlanos(gerenciar = false) {
  return useQuery({
    queryKey: ['planos', gerenciar ? 'admin' : 'catalogo'],
    queryFn: async ({ signal }) => (await (gerenciar ? api : apiPublica).get('/planos', { signal })).data,
  });
}

export function useGerenciarPlanos() {
  const cache = useQueryClient();
  const invalidar = () => Promise.all([
    cache.invalidateQueries({ queryKey: ['planos'] }),
    cache.invalidateQueries({ queryKey: ['dashboard-admin'] }),
    cache.invalidateQueries({ queryKey: ['assinaturas'] }),
  ]);

  const salvar = useMutation({
    mutationFn: ({ id, dados }) =>
      id ? api.put(`/planos/${id}`, dados) : api.post('/planos', dados),
    onSuccess: async (_resposta, { id }) => {
      toast.success(id ? 'Plano atualizado.' : 'Plano criado.');
      await invalidar();
    },
    onError: (erro) => toast.error(mensagemErro(erro)),
  });

  const alterarStatus = useMutation({
    mutationFn: ({ id, ativo }) => api.patch(`/planos/${id}/status`, { ativo }),
    onSuccess: async (_resposta, { ativo }) => {
      toast.success(ativo ? 'Plano ativado.' : 'Plano inativado.');
      await invalidar();
    },
    onError: (erro) => toast.error(mensagemErro(erro)),
  });

  return { salvar, alterarStatus };
}
