
import { ArrowDown } from 'lucide-react';
import { CardPlano } from '../../components/dominio/CardPlano';
import { FeedbackEstado } from '../../components/ui/FeedbackEstado';
import { useAuth } from '../../contexts/AuthContext';
import { usePlanos } from '../../hooks/usePlanos';

export function CatalogoPublico() {
  const { usuario } = useAuth();
  const planos = usePlanos();
  const destino = usuario?.papel === 'admin' ? '/admin/planos' : usuario ? '/aluno/planos' : '/cadastro';
  const rotulo = usuario?.papel === 'admin' ? 'Gerenciar planos' : usuario ? 'Escolher no painel' : 'Começar cadastro';

  return <>
    <section className="hero-publico">
      <div className="largura-publica">
        <h1>Planos para sua<br /><em>rotina de treino.</em></h1>
        <p>Escolha o prazo que combina com você e acompanhe seus check-ins em um só lugar.</p>
        <a href="#planos" className="botao botao-primario">Ver planos <ArrowDown size={17} /></a>
      </div>
    </section>
    <section className="largura-publica secao-catalogo" id="planos">
      <div className="cabecalho-pagina"><div><h2>Planos disponíveis</h2><p>Compare a vigência e o valor mensal de cada plano.</p></div></div>
      {planos.isPending && <FeedbackEstado tipo="carregando" mensagem="Carregando planos…" />}
      {planos.isError && <FeedbackEstado tipo="erro" erro={planos.error} tentar={() => void planos.refetch()} />}
      {planos.data && (planos.data.length
        ? <div className="grade-planos">{planos.data.map((plano) =>
          <CardPlano key={plano.id} plano={plano} acao={{ tipo: 'publico', destino, rotulo }} />)}</div>
        : <FeedbackEstado tipo="vazio" mensagem="Nenhum plano disponível no momento." />)}
    </section>
  </>;
}
