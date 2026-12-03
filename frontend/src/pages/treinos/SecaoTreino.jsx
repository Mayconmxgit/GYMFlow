import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

export function SecaoTreino({ titulo, detalhe, aberta, alternar, children }) {
  const id = useId();
  return <section className="card min-w-0">
    <h3 className="text-lg">
      <button type="button" id={id} aria-expanded={aberta} aria-controls={`${id}-conteudo`}
        onClick={alternar} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-3 text-left">
        <span className="min-w-0">
          <span className="block [overflow-wrap:anywhere]">{titulo}</span>
          {detalhe && <span className="block mt-1 text-sm font-normal text-[var(--suave)]">{detalhe}</span>}
        </span>
        <ChevronDown aria-hidden="true" size={20} className={aberta ? 'shrink-0 rotate-180' : 'shrink-0'} />
      </button>
    </h3>
    <div id={`${id}-conteudo`} role="region" aria-labelledby={id} hidden={!aberta}>
      {children}
    </div>
  </section>;
}
