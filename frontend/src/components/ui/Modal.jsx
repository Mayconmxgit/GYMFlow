
import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { Botao } from './Botao';

export function Modal({ titulo, fechar, bloqueado, children }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const dialogo = ref.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, []);

  return <dialog ref={ref} aria-labelledby={id} className="modal" onCancel={(evento) => {
    evento.preventDefault();
    if (!bloqueado) fechar();
  }}>
    <header>
      <h2 id={id}>{titulo}</h2>
      <Botao variante="discreto" aria-label="Fechar" disabled={bloqueado} onClick={fechar}><X size={20} /></Botao>
    </header>
    {children}
  </dialog>;
}
