/**
 * Helpers da escala mensal da daily.
 *
 * Mesma regra de fuso da escala semanal (`./week`): a coluna `month` é um
 * `@db.Date`, então tudo aqui trafega como meia-noite UTC do primeiro dia do
 * mês. Ler componentes locais de uma data UTC jogaria o mês inteiro para trás
 * em fusos negativos.
 */

export const MONTHS = [
  { value: 1, label: "Janeiro" },
  { value: 2, label: "Fevereiro" },
  { value: 3, label: "Março" },
  { value: 4, label: "Abril" },
  { value: 5, label: "Maio" },
  { value: 6, label: "Junho" },
  { value: 7, label: "Julho" },
  { value: 8, label: "Agosto" },
  { value: 9, label: "Setembro" },
  { value: 10, label: "Outubro" },
  { value: 11, label: "Novembro" },
  { value: 12, label: "Dezembro" },
] as const;

/**
 * Primeiro dia do mês em que `date` cai, como meia-noite UTC.
 * Usa o calendário *local* de propósito: o ponto de partida é um instante
 * ("agora"), e o que vale é o mês que a pessoa está vendo.
 */
export function toMonthStart(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), 1));
}

/** Primeiro dia UTC de um mês específico (`month` de 1 a 12). */
export function monthStartOf(year: number, month: number): Date {
  return new Date(Date.UTC(year, month - 1, 1));
}

/** "YYYY-MM-DD" do primeiro dia do mês. */
export function toISOMonth(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Ano válido para a tela; qualquer coisa fora da faixa cai no ano atual. */
export function parseYear(value?: string | null): number {
  const year = Number(value);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return new Date().getFullYear();
  }
  return year;
}

/** Mês (1..12) de uma data, pelo calendário local. */
export function currentMonth(date = new Date()): number {
  return date.getMonth() + 1;
}

export function currentYear(date = new Date()): number {
  return date.getFullYear();
}

export function monthLabel(month: number): string {
  return MONTHS.find((item) => item.value === month)?.label ?? "";
}

/** Ex.: "Set" — usado como etiqueta curta no card. */
export function shortMonthLabel(month: number): string {
  return monthLabel(month).slice(0, 3);
}
