
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { mensagemErro } from '../../lib/api';
import type { DadosPlano, Plano } from '../../lib/tipos';
import { Botao } from '../ui/Botao';
import { AreaTexto, Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

const esquema = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do plano.').max(100, 'Use até 100 caracteres.'),
  descricao: z.string().trim().min(1, 'Informe a descrição.').max(1000, 'Use até 1.000 caracteres.'),
  valor_mensal: z.number({ error: 'Informe o valor mensal.' }).min(0, 'Informe um valor a partir de zero.')
    .max(99999999.99, 'Valor acima do limite.')
    .refine((valor) => /^\d+(\.\d{1,2})?$/.test(String(valor)), 'Informe até duas casas decimais.'),
  duracao_meses: z.number({ error: 'Informe a duração.' }).int('Informe meses inteiros.').min(1, 'Informe ao menos 1 mês.').max(120, 'Informe até 120 meses.'),
});

interface Props {
  plano: Plano | null;
  fechar: () => void;
  salvar: (dados: DadosPlano) => Promise<void>;
  carregando: boolean;
}

export function FormularioPlanoModal({ plano, fechar, salvar, carregando }: Props) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<DadosPlano>({
    resolver: zodResolver(esquema),
    defaultValues: {
      nome: plano?.nome ?? '',
      descricao: plano?.descricao ?? '',
      valor_mensal: plano ? Number(plano.valor_mensal) : undefined,
      duracao_meses: plano?.duracao_meses ?? 1,
    },
  });

  const enviar = handleSubmit(async (dados) => {
    try { await salvar(dados); } catch (erro) { setError('root', { message: mensagemErro(erro) }); }
  });

  return <Modal titulo={plano ? 'Editar plano' : 'Novo plano'} fechar={fechar} bloqueado={carregando}>
    <form className="formulario" noValidate onSubmit={enviar}>
      <Input rotulo="Nome do plano" required maxLength={100} erro={errors.nome?.message} {...register('nome')} />
      <AreaTexto rotulo="Descrição" required maxLength={1000} rows={3} erro={errors.descricao?.message} {...register('descricao')} />
      <div className="formulario-colunas">
        <Input rotulo="Valor mensal (R$)" type="number" required min="0" step="0.01" erro={errors.valor_mensal?.message}
          {...register('valor_mensal', { valueAsNumber: true })} />
        <Input rotulo="Duração (meses)" type="number" required min="1" max="120" erro={errors.duracao_meses?.message}
          {...register('duracao_meses', { valueAsNumber: true })} />
      </div>
      {errors.root?.message && <p className="erro-formulario" role="alert">{errors.root.message}</p>}
      <div className="modal-acoes">
        <Botao variante="secundario" onClick={fechar} disabled={carregando}>Cancelar</Botao>
        <Botao type="submit" carregando={carregando}>Salvar plano</Botao>
      </div>
    </form>
  </Modal>;
}
