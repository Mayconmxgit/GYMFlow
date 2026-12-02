
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Botao } from './Botao';

interface Props {
  pagina: number;
  temProxima: boolean;
  carregando: boolean;
  mudar: (pagina: number) => void;
}

export function Paginacao({ pagina, temProxima, carregando, mudar }: Props) {
  if (pagina === 1 && !temProxima) return null;
  return <nav className="paginacao" aria-label="Paginação">
    <Botao variante="secundario" onClick={() => mudar(pagina - 1)} disabled={pagina === 1 || carregando}
      aria-label="Página anterior"><ChevronLeft size={17} /></Botao>
    <span aria-live="polite">Página {pagina}</span>
    <Botao variante="secundario" onClick={() => mudar(pagina + 1)} disabled={!temProxima || carregando}
      aria-label="Próxima página"><ChevronRight size={17} /></Botao>
  </nav>;
}
