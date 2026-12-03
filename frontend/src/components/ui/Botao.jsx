
export function Botao({ variante = 'primario', carregando = false, className = '', type = 'button', children, disabled, ...props }) {
  return <button {...props} type={type} className={`botao botao-${variante} ${className}`}
    disabled={carregando || disabled} aria-busy={carregando || undefined}>
    {carregando && <span className="spinner" aria-hidden="true" />}
    {children}
  </button>;
}
