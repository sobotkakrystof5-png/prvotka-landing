/**
 * Modelový výpočet pro kalkulačku návratnosti (brief, část 6.6, přestavba 2026-12-07).
 *
 * Postup je stejný, jaký by si udělal majitel kanceláře na papíře:
 * hrubá mzda → náklad zaměstnavatele → cena hodiny → cena minuty
 * → kolik stojí ušetřené minuty na jedné faktuře → kolik za měsíc
 * → minus měsíční správa → za kolik měsíců se vrátí cena aplikace.
 *
 * Čistá funkce, zaokrouhluje se až při zobrazení.
 */

export interface SavingsInput {
  /** Faktur měsíčně. */
  invoicesPerMonth: number;
  /** Hrubá měsíční mzda účetní v Kč. */
  grossSalary: number;
  /** Kolik minut práce ušetří aplikace na jedné faktuře. */
  minutesSaved: number;
}

export interface SavingsOptions {
  /** Jednorázová cena aplikace v Kč. */
  price: number;
  /** Měsíční správa v Kč. */
  monthlyFee: number;
  /** Horizont grafu v měsících. */
  horizonMonths?: number;
}

export interface BalancePoint {
  month: number;
  /** Kumulativní čistý výsledek: úspora minus cena a správa (v Kč, na začátku záporný). */
  balance: number;
}

export interface SavingsResult {
  /** Náklad zaměstnavatele měsíčně (mzda + odvody). */
  employerCost: number;
  hourlyCost: number;
  minuteCost: number;
  /** Kolik Kč ušetří jedna faktura. */
  savingPerInvoice: number;
  hoursSavedPerMonth: number;
  hoursSavedPerYear: number;
  /** Ušetřené hodiny za rok v osmihodinových dnech. */
  workDaysPerYear: number;
  /** Ušetřená práce jako podíl úvazku (produktivní hodiny měsíčně). */
  fteShare: number;
  /** Hodnota ušetřené práce měsíčně, před správou. */
  grossPerMonth: number;
  grossPerYear: number;
  /** Po odečtení správy. Může být záporné. */
  netPerMonth: number;
  /** Za kolik měsíců se vrátí cena. `null`, když úspora nepokryje ani správu. */
  paybackMonths: number | null;
  /** Čistý výsledek na konci horizontu (úspora − cena − správa). */
  netOverHorizon: number;
  /** Od kolika faktur měsíčně úspora pokryje aspoň správu. */
  breakEvenInvoices: number;
  horizonMonths: number;
  series: BalancePoint[];
}

/** Odvody zaměstnavatele: sociální 24,8 % + zdravotní 9 %. */
export const EMPLOYER_LEVY = 0.338;
/** Produktivní hodiny účetní měsíčně (bez dovolené, porad a telefonů). */
export const PRODUCTIVE_HOURS = 140;
export const WORKDAY_HOURS = 8;
export const DEFAULT_HORIZON_MONTHS = 36;

export const DEFAULT_INPUT: SavingsInput = {
  invoicesPerMonth: 1000,
  grossSalary: 42500,
  minutesSaved: 2,
};

export const INPUT_LIMITS = {
  invoicesPerMonth: { min: 300, max: 10000, step: 50 },
  grossSalary: { min: 30000, max: 80000, step: 500 },
  minutesSaved: { min: 1, max: 5, step: 0.5 },
} as const satisfies Record<keyof SavingsInput, { min: number; max: number; step: number }>;

/** Rychlá volba objemu pod posuvníkem. */
export const INVOICE_PRESETS: readonly number[] = [500, 1000, 3000, 10000];

/**
 * Zastávky posuvníku faktur. Rozsah 300–10 000 je široký, proto posuvník
 * není lineární: do 1 000 po 50, do 3 000 po 100, dál po 250.
 */
export const INVOICE_STOPS: readonly number[] = [
  ...steps(300, 1000, 50),
  ...steps(1100, 3000, 100),
  ...steps(3250, 10000, 250),
];

function steps(from: number, to: number, step: number): number[] {
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);
}

/** Index nejbližší zastávky posuvníku k libovolné hodnotě (např. zapsané do pole). */
export function nearestStopIndex(stops: readonly number[], value: number): number {
  let best = 0;
  for (let index = 1; index < stops.length; index += 1) {
    if (Math.abs(stops[index] - value) < Math.abs(stops[best] - value)) best = index;
  }
  return best;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Omezí vstupy na povolený rozsah kalkulačky. */
export function clampInput(input: SavingsInput): SavingsInput {
  return {
    invoicesPerMonth: clamp(input.invoicesPerMonth, INPUT_LIMITS.invoicesPerMonth.min, INPUT_LIMITS.invoicesPerMonth.max),
    grossSalary: clamp(input.grossSalary, INPUT_LIMITS.grossSalary.min, INPUT_LIMITS.grossSalary.max),
    minutesSaved: clamp(input.minutesSaved, INPUT_LIMITS.minutesSaved.min, INPUT_LIMITS.minutesSaved.max),
  };
}

export function computeSavings(input: SavingsInput, options: SavingsOptions): SavingsResult {
  const { invoicesPerMonth, grossSalary, minutesSaved } = input;
  const { price, monthlyFee } = options;
  const horizon = Math.max(1, Math.round(options.horizonMonths ?? DEFAULT_HORIZON_MONTHS));

  const employerCost = grossSalary * (1 + EMPLOYER_LEVY);
  const hourlyCost = employerCost / PRODUCTIVE_HOURS;
  const minuteCost = hourlyCost / 60;
  const savingPerInvoice = minuteCost * minutesSaved;

  const hoursSavedPerMonth = (invoicesPerMonth * minutesSaved) / 60;
  const grossPerMonth = invoicesPerMonth * savingPerInvoice;
  const netPerMonth = grossPerMonth - monthlyFee;
  const paybackMonths = netPerMonth > 0 ? price / netPerMonth : null;

  const series: BalancePoint[] = [];
  for (let month = 0; month <= horizon; month += 1) {
    series.push({ month, balance: -price + netPerMonth * month });
  }

  return {
    employerCost,
    hourlyCost,
    minuteCost,
    savingPerInvoice,
    hoursSavedPerMonth,
    hoursSavedPerYear: hoursSavedPerMonth * 12,
    workDaysPerYear: (hoursSavedPerMonth * 12) / WORKDAY_HOURS,
    fteShare: hoursSavedPerMonth / PRODUCTIVE_HOURS,
    grossPerMonth,
    grossPerYear: grossPerMonth * 12,
    netPerMonth,
    paybackMonths,
    netOverHorizon: netPerMonth * horizon - price,
    breakEvenInvoices: savingPerInvoice > 0 ? monthlyFee / savingPerInvoice : Number.POSITIVE_INFINITY,
    horizonMonths: horizon,
    series,
  };
}
