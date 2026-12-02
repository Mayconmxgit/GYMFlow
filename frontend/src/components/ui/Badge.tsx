
import type { ReactNode } from 'react';

export function Badge({ tom = 'neutro', children }: { tom?: 'positivo' | 'neutro' | 'alerta'; children: ReactNode }) {
  return <span className={`badge badge-${tom}`}>{children}</span>;
}
