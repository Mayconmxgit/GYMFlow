
export function Card({ className = '', ...props }) {
  return <section {...props} className={`card ${className}`} />;
}
