
import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { LayoutPrivado } from '../components/layout/LayoutPrivado';
import { LayoutPublico } from '../components/layout/LayoutPublico';
import { FeedbackEstado } from '../components/ui/FeedbackEstado';
import { CatalogoPublico } from '../pages/publicas/CatalogoPublico';
import { RotaProtegida, RotaVisitante } from './RotaProtegida';

const MeuTreino = lazy(() => import('../pages/treinos/MeuTreino'));
const GerenciarTreinos = lazy(() => import('../pages/treinos/GerenciarTreinos'));
const CadastroInstrutor = lazy(() => import('../pages/treinos/CadastroInstrutor'));
const AtivarInstrutor = lazy(() => import('../pages/treinos/AtivarInstrutor'));

const Login = lazy(() => import('../pages/publicas/Login').then(({ Login }) => ({ default: Login })));
const Cadastro = lazy(() => import('../pages/publicas/Cadastro').then(({ Cadastro }) => ({ default: Cadastro })));
const DashboardAdmin = lazy(() => import('../pages/admin/DashboardAdmin').then(({ DashboardAdmin }) => ({ default: DashboardAdmin })));
const GerenciarAssinaturas = lazy(() => import('../pages/admin/GerenciarAssinaturas').then(({ GerenciarAssinaturas }) => ({ default: GerenciarAssinaturas })));
const GerenciarPlanos = lazy(() => import('../pages/admin/GerenciarPlanos').then(({ GerenciarPlanos }) => ({ default: GerenciarPlanos })));
const RelatorioCheckins = lazy(() => import('../pages/admin/RelatorioCheckins').then(({ RelatorioCheckins }) => ({ default: RelatorioCheckins })));
const DashboardAluno = lazy(() => import('../pages/aluno/DashboardAluno').then(({ DashboardAluno }) => ({ default: DashboardAluno })));
const HistoricoCheckins = lazy(() => import('../pages/aluno/HistoricoCheckins').then(({ HistoricoCheckins }) => ({ default: HistoricoCheckins })));
const PlanosAluno = lazy(() => import('../pages/aluno/PlanosAluno').then(({ PlanosAluno }) => ({ default: PlanosAluno })));

export function AppRoutes() {
  return <Suspense fallback={<FeedbackEstado tipo="carregando" />}><Routes>
    <Route element={<LayoutPublico />}>
      <Route index element={<CatalogoPublico />} />
      <Route path="ativar-instrutor" element={<AtivarInstrutor />} />
      <Route element={<RotaVisitante />}>
        <Route path="login" element={<Login />} />
        <Route path="cadastro" element={<Cadastro />} />
      </Route>
      <Route path="*" element={<div className="estado"><h1>Página não encontrada</h1><Link to="/">Voltar ao catálogo</Link></div>} />
    </Route>
    <Route path="aluno" element={<RotaProtegida papel="aluno" />}>
      <Route element={<LayoutPrivado />}>
        <Route index element={<DashboardAluno />} />
        <Route path="treino" element={<MeuTreino />} />
        <Route path="planos" element={<PlanosAluno />} />
        <Route path="checkins" element={<HistoricoCheckins />} />
      </Route>
    </Route>
    <Route path="instrutor" element={<RotaProtegida papel="instrutor" />}>
      <Route element={<LayoutPrivado />}>
        <Route index element={<GerenciarTreinos />} />
      </Route>
    </Route>
    <Route path="admin" element={<RotaProtegida papel="admin" />}>
      <Route element={<LayoutPrivado />}>
        <Route index element={<DashboardAdmin />} />
        <Route path="treinos" element={<GerenciarTreinos />} />
        <Route path="instrutores" element={<CadastroInstrutor />} />
        <Route path="planos" element={<GerenciarPlanos />} />
        <Route path="assinaturas" element={<GerenciarAssinaturas />} />
        <Route path="checkins" element={<RelatorioCheckins />} />
      </Route>
    </Route>
  </Routes></Suspense>;
}
