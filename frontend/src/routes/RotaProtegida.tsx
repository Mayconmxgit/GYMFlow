
import { Navigate, Outlet } from 'react-router-dom';
import { FeedbackEstado } from '../components/ui/FeedbackEstado';
import { useAuth } from '../contexts/AuthContext';
import type { Papel } from '../lib/tipos';
import { inicioPorPapel } from './destinos';

export function RotaProtegida({ papel }: { papel: Papel }) {
  const { usuario, carregando, erroSessao, recarregar } = useAuth();
  if (carregando) return <FeedbackEstado tipo="carregando" mensagem="Verificando sessão…" />;
  if (erroSessao && !usuario) return <FeedbackEstado tipo="erro" erro={erroSessao} tentar={recarregar} />;
  if (!usuario) return <Navigate to="/login" replace />;
  if (usuario.papel !== papel) return <Navigate to={inicioPorPapel[usuario.papel]} replace />;
  return <Outlet />;
}

export function RotaVisitante() {
  const { usuario, carregando } = useAuth();
  if (carregando) return <FeedbackEstado tipo="carregando" mensagem="Verificando sessão…" />;
  return usuario ? <Navigate to={inicioPorPapel[usuario.papel]} replace /> : <Outlet />;
}
