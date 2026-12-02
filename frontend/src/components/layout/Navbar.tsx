
import { Menu } from 'lucide-react';
import type { Usuario } from '../../lib/tipos';
import { Botao } from '../ui/Botao';

export function Navbar({ usuario, abrirMenu }: { usuario: Usuario; abrirMenu: () => void }) {
  const iniciais = usuario.nome_completo.trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase();
  return <header className="navbar">
    <Botao className="menu-mobile" variante="discreto" aria-label="Abrir menu" onClick={abrirMenu}><Menu size={23} /></Botao>
    <span className="navbar-area">{usuario.papel === 'admin' ? 'Painel administrativo' : 'Minha academia'}</span>
    <div className="usuario-topo">
      <span className="avatar" aria-hidden="true">{iniciais}</span>
      <div><strong>{usuario.nome_completo}</strong><small>{usuario.papel === 'admin' ? 'Administrador' : 'Aluno'}</small></div>
    </div>
  </header>;
}
