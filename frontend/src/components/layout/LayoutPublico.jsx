
import { ArrowRight } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { inicioPorPapel } from '../../routes/destinos';
import { Marca } from './Marca';

export function LayoutPublico() {
  const { usuario } = useAuth();
  return <div className="layout-publico">
    <header className="topo-publico">
      <div className="largura-publica">
        <Marca />
        <nav aria-label="Navegação principal">
          {usuario ? <Link to={inicioPorPapel[usuario.papel]} className="botao botao-primario">Meu painel <ArrowRight size={16} /></Link>
            : <>
              <Link to="/login" className="botao botao-discreto">Entrar</Link>
              <Link to="/cadastro" className="botao botao-primario">Criar conta <ArrowRight size={16} /></Link>
            </>}
        </nav>
      </div>
    </header>
    <main><Outlet /></main>
  </div>;
}
