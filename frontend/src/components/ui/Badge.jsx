
export function Badge({ tom = 'neutro', children }) {
  return <span className={`badge badge-${tom}`}>{children}</span>;
}
