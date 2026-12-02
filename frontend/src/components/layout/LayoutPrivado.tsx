
import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export function LayoutPrivado() {
  const { usuario, logout } = useAuth();
  const navegar = useNavigate();
  const local = useLocation();
  const menu = useRef<HTMLDialogElement>(null);
  const fechar = () => menu.current?.close();

  useEffect(() => { menu.current?.close(); }, [local.pathname]);
  if (!usuario) return null;

  function sair() {
    fechar();
    logout();
    navegar('/login', { replace: true });
  }

  return <div className="layout-privado">
    <a className="pular-link" href="#conteudo">Pular para o conteúdo</a>
    <aside className="sidebar-desktop"><Sidebar papel={usuario.papel} sair={sair} /></aside>
    <dialog ref={menu} className="menu-dialogo" aria-label="Menu do painel">
      <Sidebar papel={usuario.papel} sair={sair} fechar={fechar} />
    </dialog>
    <div className="shell-painel">
      <Navbar usuario={usuario} abrirMenu={() => menu.current?.showModal()} />
      <main id="conteudo" className="conteudo-painel"><Outlet /></main>
    </div>
  </div>;
}
