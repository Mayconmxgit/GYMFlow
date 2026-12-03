
import { CalendarDays, ClipboardList, CreditCard, LayoutGrid, Layers3, LogOut, ScanLine, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { inicioPorPapel } from '../../routes/destinos';
import { Botao } from '../ui/Botao';
import { Marca } from './Marca';

const links = {
  instrutor: [{ destino: '/instrutor', rotulo: 'Fichas de treino', icone: ClipboardList }],
  aluno: [
    { destino: '/aluno/treino', rotulo: 'Meu treino', icone: ClipboardList },
    { destino: '/aluno', rotulo: 'Visão geral', icone: LayoutGrid },
    { destino: '/aluno/planos', rotulo: 'Planos', icone: Layers3 },
    { destino: '/aluno/checkins', rotulo: 'Meus check-ins', icone: CalendarDays },
  ],
  admin: [
    { destino: '/admin/treinos', rotulo: 'Fichas de treino', icone: ClipboardList },
    { destino: '/admin/instrutores', rotulo: 'Instrutores', icone: ClipboardList },
    { destino: '/admin', rotulo: 'Visão geral', icone: LayoutGrid },
    { destino: '/admin/planos', rotulo: 'Planos', icone: Layers3 },
    { destino: '/admin/assinaturas', rotulo: 'Assinaturas', icone: CreditCard },
    { destino: '/admin/checkins', rotulo: 'Check-ins', icone: ScanLine },
  ],
};

export function Sidebar({ papel, fechar, sair }) {
  return <div className="sidebar">
    <div className="sidebar-topo">
      <Marca destino={inicioPorPapel[papel]} />
      {fechar && <Botao variante="discreto" aria-label="Fechar menu" onClick={fechar}><X size={20} /></Botao>}
    </div>
    <nav aria-label="Menu do painel">
      <p className="menu-rotulo">{papel === 'admin' ? 'Gestão da academia' : papel === 'instrutor' ? 'Área do instrutor' : 'Área do aluno'}</p>
      {links[papel].map(({ destino, rotulo, icone: Icone }) =>
        <NavLink key={destino} to={destino} end onClick={fechar}>
          <Icone size={19} aria-hidden="true" />{rotulo}
        </NavLink>)}
    </nav>
    <div className="sidebar-rodape">
      <NavLink to="/" onClick={fechar}><ClipboardList size={18} aria-hidden="true" />Catálogo público</NavLink>
      <Botao variante="discreto" onClick={sair}><LogOut size={18} aria-hidden="true" />Sair</Botao>
    </div>
  </div>;
}
