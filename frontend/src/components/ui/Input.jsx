
import { useId } from 'react';

export function Input({ rotulo, erro, id: idInformado, ...props }) {
  const idGerado = useId();
  const id = idInformado || idGerado;
  return <div className="campo">
    <label htmlFor={id}>{rotulo}</label>
    <input {...props} id={id} aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-erro` : props['aria-describedby']} />
    {erro && <small id={`${id}-erro`} className="erro-campo">{erro}</small>}
  </div>;
}

export function AreaTexto({ rotulo, erro, ...props }) {
  const id = useId();
  return <div className="campo">
    <label htmlFor={id}>{rotulo}</label>
    <textarea {...props} id={id} aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-erro` : undefined} />
    {erro && <small id={`${id}-erro`} className="erro-campo">{erro}</small>}
  </div>;
}
