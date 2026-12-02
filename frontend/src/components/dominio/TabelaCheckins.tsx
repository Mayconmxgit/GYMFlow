
import { CalendarDays } from 'lucide-react';
import { formatarData, formatarHora } from '../../lib/formatacao';
import type { Checkin } from '../../lib/tipos';
import { Badge } from '../ui/Badge';

export function TabelaCheckins({ checkins, exibirAluno = false }: { checkins: Checkin[]; exibirAluno?: boolean }) {
  return <div className="tabela-rolagem">
    <table aria-label="Histórico de check-ins">
      <thead><tr>{exibirAluno && <th scope="col">Aluno</th>}<th scope="col">Data</th><th scope="col">Horário</th><th scope="col">Registro</th></tr></thead>
      <tbody>{checkins.map((checkin) => <tr key={checkin.id}>
        {exibirAluno && <td>{checkin.aluno_nome}</td>}
        <td><span className="celula-icone"><CalendarDays size={16} aria-hidden="true" />{formatarData(checkin.data_entrada)}</span></td>
        <td>{formatarHora(checkin.data_hora_entrada)}</td>
        <td><Badge tom="positivo">Confirmado</Badge></td>
      </tr>)}</tbody>
    </table>
  </div>;
}
