
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' });
const dataCompleta = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' });
const horario = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const formatarMoeda = (valor) => moeda.format(Number(valor));
export const formatarData = (data) => dataCompleta.format(new Date(data));
export const formatarDataCurta = (data) => dataCurta.format(new Date(data));
export const formatarHora = (data) => horario.format(new Date(data));
export const formatarDuracao = (meses) => `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
