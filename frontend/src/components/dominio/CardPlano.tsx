
import { ArrowUpRight, CalendarDays, Dumbbell, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatarDuracao, formatarMoeda } from '../../lib/formatacao';
import type { Plano } from '../../lib/tipos';
import { Badge } from '../ui/Badge';
import { Botao } from '../ui/Botao';
import { Card } from '../ui/Card';

type Acao =
  | { tipo: 'publico'; destino: string; rotulo: string }
  | { tipo: 'aluno'; contratar: () => void; atual: boolean; carregando: boolean }
  | { tipo: 'admin'; editar: () => void; alterarStatus: () => void; carregando: boolean };

export function CardPlano({ plano, acao }: { plano: Plano; acao: Acao }) {
  return <Card className={`plano-card ${acao.tipo === 'aluno' && acao.atual ? 'plano-atual' : ''}`}>
    <div className="plano-topo">
      <span className="icone-bloco"><Dumbbell size={22} aria-hidden="true" /></span>
      {acao.tipo === 'admin' && <Badge tom={plano.ativo ? 'positivo' : 'neutro'}>{plano.ativo ? 'Ativo' : 'Inativo'}</Badge>}
      {acao.tipo === 'aluno' && acao.atual && <Badge tom="positivo">Seu plano</Badge>}
    </div>
    <h3>{plano.nome}</h3>
    <p className="plano-descricao">{plano.descricao}</p>
    <div className="plano-preco"><strong>{formatarMoeda(plano.valor_mensal)}</strong><span>/ mês</span></div>
    <div className="plano-duracao"><CalendarDays size={16} aria-hidden="true" />{formatarDuracao(plano.duracao_meses)} de vigência</div>
    <div className="plano-acoes">
      {acao.tipo === 'publico' && <Link className="botao botao-secundario" to={acao.destino}>
        {acao.rotulo}<ArrowUpRight size={17} aria-hidden="true" />
      </Link>}
      {acao.tipo === 'aluno' && <Botao variante={acao.atual ? 'secundario' : 'primario'} onClick={acao.contratar} disabled={acao.carregando}>
        {acao.atual ? 'Renovar plano' : 'Contratar plano'}<ArrowUpRight size={17} aria-hidden="true" />
      </Botao>}
      {acao.tipo === 'admin' && <>
        <Botao variante="secundario" onClick={acao.editar} aria-label={`Editar ${plano.nome}`}><Pencil size={16} />Editar</Botao>
        <Botao variante="discreto" onClick={acao.alterarStatus} disabled={acao.carregando} aria-label={`${plano.ativo ? 'Inativar' : 'Ativar'} ${plano.nome}`}>
          {plano.ativo ? 'Inativar' : 'Ativar'}
        </Botao>
      </>}
    </div>
  </Card>;
}
