
import { Dumbbell } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Marca({ destino = '/' }: { destino?: string }) {
  return <Link className="marca" to={destino} aria-label="GymFlow, página inicial">
    <span className="marca-icone"><Dumbbell size={20} strokeWidth={2.6} /></span>
    <span>Gym<span className="marca-realce">Flow</span></span>
  </Link>;
}
