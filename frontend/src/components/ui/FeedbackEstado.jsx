
import { CircleAlert, Inbox, LoaderCircle } from 'lucide-react';
import { mensagemErro } from '../../lib/api';
import { Botao } from './Botao';

export function FeedbackEstado(props) {
  if (props.tipo === 'carregando') return <div className="estado" role="status">
    <LoaderCircle className="girando" />{props.mensagem ?? 'Carregando…'}
  </div>;
  if (props.tipo === 'vazio') return <div className="estado"><Inbox aria-hidden="true" />{props.mensagem}</div>;
  return <div className="estado estado-erro" role="alert">
    <CircleAlert aria-hidden="true" />
    <p>{mensagemErro(props.erro)}</p>
    {props.tentar && <Botao variante="secundario" onClick={props.tentar}>Tentar novamente</Botao>}
  </div>;
}
