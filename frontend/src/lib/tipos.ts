
export type Papel = 'admin' | 'aluno';

export interface Usuario {
  id: string;
  nome_completo: string;
  email: string;
  papel: Papel;
}

export interface Sessao {
  token: string;
  usuario: Usuario;
}

export interface DadosPlano {
  nome: string;
  descricao: string;
  valor_mensal: number;
  duracao_meses: number;
}

export interface Plano extends Omit<DadosPlano, 'valor_mensal'> {
  id: string;
  valor_mensal: string;
  ativo: 0 | 1;
  criado_em: string;
}

export interface Assinatura {
  id: string;
  usuario_id: string;
  plano_id: string;
  plano_nome: string;
  aluno_nome?: string;
  data_inicio: string;
  data_fim: string;
  status: 'ativa' | 'vencida' | 'cancelada';
}

export interface Checkin {
  id: string;
  usuario_id: string;
  assinatura_id: string;
  aluno_nome?: string;
  data_hora_entrada: string;
  data_entrada: string;
}

export interface Paginado<T> {
  itens: T[];
  pagina: number;
  tem_proxima: boolean;
}

export interface DashboardAdminDados {
  alunos_ativos: number;
  assinaturas_ativas: number;
  planos_ativos: number;
  checkins_hoje: number;
  checkins_por_dia: { data: string; total: number }[];
}
