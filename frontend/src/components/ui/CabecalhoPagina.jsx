
export function CabecalhoPagina({ titulo, descricao, acao }) {
  return <header className="cabecalho-pagina">
    <div><h1>{titulo}</h1><p>{descricao}</p></div>{acao}
  </header>;
}
