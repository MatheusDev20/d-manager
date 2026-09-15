/**
 * Helpers da escala semanal de revisores.
 *
 * A coluna `weekStart` é um `@db.Date`, então o Prisma sempre devolve/espera
 * meia-noite em UTC. Toda a matemática de semana aqui é feita em UTC de
 * propósito: usar horário local faria a segunda-feira "andar" um dia
 * dependendo do fuso de quem abriu a tela.
 */

export const WEEKDAYS = [
  { value: 1, short: "Seg", label: "Segunda-feira" },
  { value: 2, short: "Ter", label: "Terça-feira" },
  { value: 3, short: "Qua", label: "Quarta-feira" },
  { value: 4, short: "Qui", label: "Quinta-feira" },
  { value: 5, short: "Sex", label: "Sexta-feira" },
] as const;

/**
 * Recua uma data UTC até a segunda-feira da sua semana.
 * Só recebe meia-noite UTC: ler componentes locais aqui jogaria a semana um
 * dia (ou uma semana inteira, no domingo) para trás em fusos negativos.
 */
function snapToMonday(utcMidnight: Date): Date {
  const result = new Date(utcMidnight);
  // getUTCDay(): 0=dom ... 6=sáb. Domingo pertence à semana que começou na
  // segunda anterior, por isso o -6.
  const day = result.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  result.setUTCDate(result.getUTCDate() + diff);
  return result;
}

/**
 * Segunda-feira da semana em que `date` cai, como meia-noite UTC.
 * Usa o dia do calendário *local* de propósito: o ponto de partida é um
 * instante ("agora"), e o que vale é a data que a pessoa está vendo.
 */
export function toWeekStart(date: Date): Date {
  return snapToMonday(
    new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())),
  );
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Converte "YYYY-MM-DD" em Date UTC. Inválido/ausente cai na semana atual. */
export function fromISODate(value?: string | null): Date {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return toWeekStart(new Date());
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return toWeekStart(new Date());
  return snapToMonday(parsed);
}

export function addWeeks(weekStart: Date, amount: number): Date {
  const next = new Date(weekStart);
  next.setUTCDate(next.getUTCDate() + amount * 7);
  return next;
}

/** Data do dia `weekday` (1=seg) dentro da semana de `weekStart`. */
export function dateOfWeekday(weekStart: Date, weekday: number): Date {
  const date = new Date(weekStart);
  date.setUTCDate(date.getUTCDate() + (weekday - 1));
  return date;
}

const dayMonth = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "UTC",
});

export function formatDayMonth(date: Date): string {
  return dayMonth.format(date);
}

/** Ex.: "15/09 — 19/09". */
export function formatWeekRange(weekStart: Date): string {
  return `${formatDayMonth(weekStart)} — ${formatDayMonth(dateOfWeekday(weekStart, 5))}`;
}

/** 1..5 para dias úteis, `null` no fim de semana. */
export function currentWeekday(date = new Date()): number | null {
  const day = date.getDay();
  return day >= 1 && day <= 5 ? day : null;
}
