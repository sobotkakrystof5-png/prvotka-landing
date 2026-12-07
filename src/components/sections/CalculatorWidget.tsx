"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { animate, m, useMotionValue, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { site } from "@/config/site";
import { cs } from "@/content/cs";
import {
  DEFAULT_HORIZON_MONTHS,
  DEFAULT_INPUT,
  EMPLOYER_LEVY,
  INPUT_LIMITS,
  INVOICE_PRESETS,
  INVOICE_STOPS,
  PRODUCTIVE_HOURS,
  computeSavings,
  nearestStopIndex,
  type SavingsInput,
} from "@/lib/savings";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { BalanceChart } from "./BalanceChart";

/**
 * Kalkulačka návratnosti (brief 6.6, přestavba 2026-12-07). Výpočet je čistá
 * funkce v `src/lib/savings.ts`. Příběh zleva doprava: vaše čísla a jak
 * z nich vychází cena minuty → kolik vás přepisování stojí dnes → kolik
 * zůstane po správě → cena, návratnost a výsledek za 3 roky → graf.
 *
 * Cena se ukazuje jen při `site.showPrice` (vždy s „nejsem plátce DPH“).
 */

const czk = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 });
const twoDecimals = new Intl.NumberFormat("cs-CZ", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const oneDecimal = new Intl.NumberFormat("cs-CZ", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const plain = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 });
const factor = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 3 });
const share = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 2 });

const NB = " ";
const money = (value: number, round = 1) =>
  `${czk.format(Math.round(value / round) * round)}${NB}Kč`;
const signed = (value: number, round = 100) =>
  `${value < 0 ? "−" : "+"}${NB}${money(Math.abs(value), round)}`;

type FieldKey = keyof SavingsInput;

export function CalculatorWidget() {
  const { calculator } = cs;
  const [input, setInput] = useState<SavingsInput>(DEFAULT_INPUT);
  const set = (key: FieldKey) => (value: number) =>
    setInput((current) => ({ ...current, [key]: value }));

  const price = site.price;
  const fee = site.monthlyFee ?? 0;
  const showPrice = site.showPrice;
  const result = useMemo(
    () =>
      computeSavings(input, {
        price,
        monthlyFee: fee,
        horizonMonths: DEFAULT_HORIZON_MONTHS,
      }),
    [input, price, fee],
  );

  // Pracovní dny: od deseti celé, pod deset na jedno desetinné místo.
  const dayCount =
    result.workDaysPerYear >= 10
      ? Math.round(result.workDaysPerYear)
      : Math.round(result.workDaysPerYear * 10) / 10;

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
      {/* Vstupy a odvození ceny minuty */}
      <div className="lg:col-span-6 lg:self-start xl:col-span-5">
        <div className="rounded-sm border border-rule bg-sheet shadow-paper">
          <div className="p-5 sm:p-7">
            <NumberSlider
              field="invoicesPerMonth"
              size="lg"
              stops={INVOICE_STOPS}
              marks={[500, 1000, 3000]}
              value={input.invoicesPerMonth}
              onChange={set("invoicesPerMonth")}
            />
            <Presets
              value={input.invoicesPerMonth}
              onChange={set("invoicesPerMonth")}
            />
          </div>

          <fieldset className="border-t border-rule p-5 sm:p-7">
            <legend className="sr-only">{calculator.assumptions}</legend>
            <div className="flex flex-col gap-6">
              <NumberSlider
                field="grossSalary"
                value={input.grossSalary}
                onChange={set("grossSalary")}
              />
              <NumberSlider
                field="minutesSaved"
                value={input.minutesSaved}
                onChange={set("minutesSaved")}
              />
            </div>
          </fieldset>

          {/* Odvození: stejný výpočet, jaký by si majitel udělal na papíře */}
          <div className="border-t border-dashed border-rule bg-paper/60 p-5 sm:px-7 sm:py-6">
            <p className="type-label text-ink">{calculator.derivation.title}</p>
            <dl className="mt-4 font-mono text-[0.82rem] tabular sm:text-[0.86rem]">
              <DerivationRow
                label={calculator.derivation.salary}
                value={money(input.grossSalary)}
              />
              <DerivationRow
                op={`×${factor.format(1 + EMPLOYER_LEVY)}`}
                opText={`${calculator.derivation.times} ${factor.format(1 + EMPLOYER_LEVY)}`}
                label={calculator.derivation.employer}
                value={
                  <AnimatedNumber
                    value={result.employerCost}
                    format={(v) => money(v, 10)}
                  />
                }
              />
              <DerivationRow
                op={`÷${PRODUCTIVE_HOURS}`}
                opText={`${calculator.derivation.divided} ${PRODUCTIVE_HOURS}`}
                label={calculator.derivation.hourly}
                value={
                  <AnimatedNumber
                    value={result.hourlyCost}
                    format={(v) => `${czk.format(v)}${NB}Kč`}
                  />
                }
              />
              <DerivationRow
                op="÷60"
                opText={`${calculator.derivation.divided} 60`}
                label={calculator.derivation.minute}
                value={
                  <AnimatedNumber
                    value={result.minuteCost}
                    format={(v) => `${twoDecimals.format(v)}${NB}Kč`}
                  />
                }
              />
              <DerivationRow
                op={`×${plain.format(input.minutesSaved)}${NB}min`}
                opText={`${calculator.derivation.times} ${plain.format(input.minutesSaved)} min`}
                label={calculator.derivation.perInvoice}
                value={
                  <AnimatedNumber
                    value={result.savingPerInvoice}
                    format={(v) => `${twoDecimals.format(v)}${NB}Kč`}
                  />
                }
                total
              />
            </dl>
          </div>
        </div>
      </div>

      {/* Výsledek */}
      <div className="lg:col-span-6 xl:col-span-7">
        {/* 1. Problém: kolik to stojí dnes */}
        <div>
          <p className="text-[0.95rem] text-ink-muted">
            {calculator.problem.label}
          </p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 font-heading leading-none tracking-[-0.025em] tabular">
            <span className="text-[clamp(2.75rem,5.6vw,5.25rem)] whitespace-nowrap text-ink">
              <AnimatedNumber
                value={result.grossPerYear}
                format={(v) => money(v, 100)}
              />
            </span>
            <span className="text-[clamp(1.3rem,2.2vw,1.75rem)] text-ink-muted">
              {calculator.problem.perYear}
            </span>
          </p>
          <p className="mt-4 max-w-[52ch] text-[1.02rem] leading-relaxed text-ink">
            {calculator.problem.detail(
              czk.format(Math.round(result.hoursSavedPerYear)),
              plain.format(dayCount),
              dayCount,
              result.fteShare < 0.01
                ? "méně než 0,01"
                : share.format(result.fteShare),
            )}
          </p>
        </div>

        {/* 2. Měsíční výkaz: ušetřená práce − správa = zůstane */}
        {showPrice ? (
          <table className="mt-9 w-full border-collapse text-left tabular">
            <caption className="type-label mb-2 text-left text-ink">
              {calculator.ledger.title}
            </caption>
            <tbody className="font-mono text-[0.92rem] sm:text-[1rem]">
              <tr className="border-b border-rule">
                <th
                  scope="row"
                  className="py-3 pr-4 font-sans text-[0.95rem] font-normal"
                >
                  {calculator.ledger.saved}
                </th>
                <td className="py-3 text-right whitespace-nowrap">
                  <AnimatedNumber
                    value={result.grossPerMonth}
                    format={(v) => `+${NB}${money(v, 10)}`}
                  />
                </td>
              </tr>
              <tr className="border-b-2 border-ink/80">
                <th
                  scope="row"
                  className="py-3 pr-4 font-sans text-[0.95rem] font-normal"
                >
                  {calculator.ledger.fee}
                </th>
                <td className="py-3 text-right whitespace-nowrap text-ink-muted">{`−${NB}${money(fee)}`}</td>
              </tr>
            </tbody>
            <tfoot className="font-mono text-[1.02rem] sm:text-[1.15rem]">
              <tr>
                <th
                  scope="row"
                  className="py-3 pr-4 font-sans text-[1rem] font-semibold"
                >
                  {calculator.ledger.net}
                </th>
                <td
                  className={cn(
                    "py-3 text-right font-semibold whitespace-nowrap",
                    result.netPerMonth > 0
                      ? "text-accent-strong"
                      : "text-error",
                  )}
                >
                  <AnimatedNumber
                    value={result.netPerMonth}
                    format={(v) => signed(v, 10)}
                  />
                </td>
              </tr>
            </tfoot>
          </table>
        ) : null}

        {/* 3. Cena, návratnost, výsledek za 3 roky */}
        {showPrice ? (
          <div className="@container mt-8 border-y border-rule">
            <dl className="grid grid-cols-1 @xl:grid-cols-[minmax(0,0.95fr)_minmax(0,0.85fr)_minmax(0,1.2fr)]">
              <Figure
                label={calculator.price.label}
                note={calculator.price.note}
              >
                <span className="mr-1.5 text-[0.6em] text-ink-muted">
                  {calculator.price.prefix}
                </span>
                {money(price)}
              </Figure>
              <Figure
                label={calculator.payback.label}
                note={
                  result.paybackMonths === null
                    ? calculator.payback.noneNote(
                        czk.format(
                          Math.ceil(result.breakEvenInvoices / 10) * 10,
                        ),
                      )
                    : calculator.payback.note
                }
                accent
              >
                {result.paybackMonths === null ? (
                  <span className="text-error">{calculator.payback.none}</span>
                ) : (
                  <AnimatedNumber
                    value={result.paybackMonths}
                    format={formatPayback}
                  />
                )}
              </Figure>
              <Figure
                label={calculator.horizon.label(result.horizonMonths)}
                note={calculator.horizon.note}
              >
                <span
                  className={
                    result.netOverHorizon < 0 ? "text-error" : undefined
                  }
                >
                  <AnimatedNumber
                    value={result.netOverHorizon}
                    format={(v) => signed(v, 1000)}
                  />
                </span>
              </Figure>
            </dl>
          </div>
        ) : null}

        {/* 4. Graf návratnosti */}
        {showPrice ? (
          <div className="mt-10">
            <h3 className="type-label mb-4 text-ink">
              {calculator.chart.title}
            </h3>
            <BalanceChart
              series={result.series}
              paybackMonths={result.paybackMonths}
              price={price}
              net={result.netPerMonth}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Návratnost: pod měsíc ve dnech, jinak v měsících na jedno desetinné místo. */
function formatPayback(value: number): string {
  const { payback } = cs.calculator;
  if (value < 1) return payback.days(Math.max(1, Math.ceil(value * 30)));
  const rounded = Math.round(value * 10) / 10;
  return payback.months(oneDecimal.format(rounded).replace(/,0$/, ""), rounded);
}

function DerivationRow({
  op,
  opText,
  label,
  value,
  total,
}: {
  /** Operace s číslem, jako na pásce kalkulačky („×1,338“). */
  op?: string;
  /** Totéž slovy pro čtečku obrazovky. */
  opText?: string;
  label: string;
  value: React.ReactNode;
  total?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-baseline gap-x-2 py-1.5",
        total &&
          "mt-1.5 border-t border-ink/70 pt-2.5 text-[0.95rem] font-semibold text-accent-strong sm:text-[1rem]",
      )}
    >
      <span aria-hidden="true" className="whitespace-nowrap text-ink-muted">
        {op}
      </span>
      <dt className={cn("font-sans", total ? "text-ink" : "text-ink-muted")}>
        {opText ? <span className="sr-only">{opText}: </span> : null}
        {label}
      </dt>
      <dd className="text-right whitespace-nowrap">{value}</dd>
    </div>
  );
}

function Figure({
  label,
  note,
  accent,
  children,
}: {
  label: string;
  note: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="border-rule py-5 @xl:px-5 @xl:first:pl-0 @xl:last:pr-0 [&:not(:first-child)]:border-t @xl:[&:not(:first-child)]:border-t-0 @xl:[&:not(:first-child)]:border-l">
      <dt className="text-[0.85rem] leading-snug text-ink-muted">{label}</dt>
      <dd
        className={cn(
          "mt-2 font-heading text-[clamp(1.6rem,2.1vw,1.95rem)] leading-none tracking-[-0.02em] whitespace-nowrap tabular",
          accent ? "text-accent" : "text-ink",
        )}
      >
        {children}
      </dd>
      <dd className="mt-2 text-[0.8rem] leading-snug text-ink-muted">{note}</dd>
    </div>
  );
}

/** Rychlá volba objemu, aktivní je ta, která odpovídá hodnotě. */
function Presets({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label={cs.calculator.presetsLabel}
      className="mt-5 flex flex-wrap gap-2"
    >
      {INVOICE_PRESETS.map((preset) => {
        const active = preset === value;
        return (
          <button
            key={preset}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(preset)}
            className={cn(
              "h-9 rounded-sm border px-3 font-mono text-[0.82rem] tabular transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              active
                ? "border-accent bg-accent text-sheet"
                : "border-rule bg-paper text-ink hover:border-field-border hover:bg-paper-deep",
            )}
          >
            {plain.format(preset)}
          </button>
        );
      })}
    </div>
  );
}

/** Plynulá změna čísla (tween max 300 ms), při omezených animacích hned. */
function AnimatedNumber({
  value,
  format,
}: {
  value: number;
  format: (value: number) => string;
}) {
  const reduce = usePrefersReducedMotion();
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, format);

  useEffect(() => {
    if (reduce) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, {
      duration: 0.3,
      ease: [0.2, 0.7, 0.2, 1],
    });
    return () => controls.stop();
  }, [value, reduce, motionValue]);

  return <m.span>{text}</m.span>;
}

function NumberSlider({
  field,
  value,
  onChange,
  size = "default",
  stops,
  marks = [],
}: {
  field: FieldKey;
  value: number;
  onChange: (value: number) => void;
  /** `lg` pro hlavní vstup (počet faktur). */
  size?: "default" | "lg";
  /** Nelineární posuvník: posouvá se po zastávkách, ne po `step`. */
  stops?: readonly number[];
  /** Mezilehlé popisky stupnice na skutečné pozici. */
  marks?: readonly number[];
}) {
  const id = useId();
  const config = cs.calculator.inputs[field];
  const limits = INPUT_LIMITS[field];
  const badge = "badge" in config ? config.badge : null;
  const valueText = `${plain.format(value)} ${config.unit}`;

  return (
    <div>
      <div
        className={cn(
          "grid gap-3",
          size === "lg"
            ? "grid-cols-1"
            : "grid-cols-[minmax(0,1fr)_auto] items-end",
        )}
      >
        <label
          htmlFor={id}
          className={cn(
            "leading-snug text-ink",
            size === "lg"
              ? "font-heading text-[clamp(1.3rem,2vw,1.6rem)] leading-[1.2]"
              : "text-[0.92rem] font-semibold",
          )}
        >
          {config.label}
          {badge ? (
            <span className="mt-0.5 block font-mono text-[0.7rem] font-normal text-warn-ink">
              {badge}
            </span>
          ) : null}
        </label>
        <NumberInput
          id={id}
          large={size === "lg"}
          unit={config.unit}
          value={value}
          min={limits.min}
          max={limits.max}
          step={limits.step}
          onChange={onChange}
        />
      </div>
      <div className="mt-3">
        {stops ? (
          <Slider
            min={0}
            max={stops.length - 1}
            step={1}
            value={[nearestStopIndex(stops, value)]}
            onValueChange={([index]) => onChange(stops[index])}
            thumbLabel={config.label}
            thumbValueText={valueText}
          />
        ) : (
          <Slider
            min={limits.min}
            max={limits.max}
            step={limits.step}
            value={[value]}
            onValueChange={([next]) => onChange(next)}
            thumbLabel={config.label}
            thumbValueText={valueText}
          />
        )}
        <div
          aria-hidden="true"
          className="relative mt-1.5 flex justify-between font-mono text-[0.7rem] text-ink-muted"
        >
          <span>{plain.format(limits.min)}</span>
          {stops
            ? marks
                .filter((mark) => stops.includes(mark))
                .map((mark) => (
                  <span
                    key={mark}
                    className="absolute -translate-x-1/2"
                    style={{
                      left: `${(stops.indexOf(mark) / (stops.length - 1)) * 100}%`,
                    }}
                  >
                    {plain.format(mark)}
                  </span>
                ))
            : null}
          <span>{plain.format(limits.max)}</span>
        </div>
      </div>
    </div>
  );
}

/** Číselné pole synchronizované s posuvníkem. Hodnota se omezí na rozsah při opuštění pole. */
function NumberInput({
  id,
  large,
  unit,
  value,
  min,
  max,
  step,
  onChange,
}: {
  id: string;
  large?: boolean;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (raw: string) => {
    const parsed = Number.parseFloat(raw.replace(",", ".").replace(/\s/g, ""));
    if (Number.isFinite(parsed)) {
      const stepped = Math.round(parsed / step) * step;
      onChange(Math.min(max, Math.max(min, Number(stepped.toFixed(2)))));
    }
    setDraft(null);
  };

  return (
    <span className="flex shrink-0 items-center gap-2">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={draft ?? plain.format(value)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit(event.currentTarget.value);
        }}
        className={cn(
          "rounded-sm border border-field-border bg-sheet px-2.5 text-right font-mono text-ink tabular outline-none focus-visible:border-accent focus-visible:shadow-[0_0_0_1px_var(--accent)]",
          large
            ? "h-12 w-[7rem] text-[1.2rem]"
            : "h-10 w-[6rem] text-[0.95rem]",
        )}
      />
      <span className="w-11 font-mono text-[0.75rem] text-ink-muted">
        {unit}
      </span>
    </span>
  );
}
