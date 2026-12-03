
import { ArrowDown } from 'lucide-react';
import { CardPlano } from '../../components/dominio/CardPlano';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { useAuth } from '../../contexts/AuthContext';
import { usePlanos } from '../../hooks/usePlanos';

export function CatalogoPublico() {
  const { usuario } = useAuth();
  const planos = usePlanos();
  const acoesPorPapel = {
    admin: { destino: '/admin/planos', rotulo: 'Gerenciar planos' },
    aluno: { destino: '/aluno/planos', rotulo: 'Escolher no painel' },
    instrutor: { destino: '/instrutor', rotulo: 'Abrir painel de treinos' },
  };
  const { destino, rotulo } = usuario
    ? acoesPorPapel[usuario.papel]
    : { destino: '/cadastro', rotulo: 'Começar cadastro' };

  return <>
    <section className="hero-publico">
      <img className="foto-academia" src="/academia.webp" alt="" fetchPriority="high" />
      <div className="largura-publica">
        <h1>Seu treino,<br /><em>no seu ritmo.</em></h1>
        <p>Escolha o prazo que combina com você e acompanhe seus check-ins em um só lugar.</p>
        <a href="#planos" className="botao botao-primario">Explorar planos <ArrowDown size={17} /></a>
      </div>
    </section>
    <section className="largura-publica secao-catalogo" id="planos">
      <div className="cabecalho-pagina"><div><h2>Escolha seu plano</h2><p>Compare os valores mensais e escolha por quanto tempo quer treinar.</p></div></div>
      {planos.isPending && <FeedbackEstado tipo="carregando" mensagem="Carregando planos…" />}
      {planos.isError && <FeedbackEstado tipo="erro" erro={planos.error} tentar={() => void planos.refetch()} />}
      {planos.data && (planos.data.length
        ? <div className="grade-planos">{planos.data.map((plano) =>
          <CardPlano key={plano.id} plano={plano} acao={{ tipo: 'publico', destino, rotulo }} />)}</div>
        : <FeedbackEstado tipo="vazio" mensagem="Nenhum plano disponível no momento." />)}
    </section>
  </>;
}
