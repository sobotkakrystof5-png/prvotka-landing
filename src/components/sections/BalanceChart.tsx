"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { animate } from "motion/react";
import type { BalancePoint } from "@/lib/savings";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { cs } from "@/content/cs";
import { cn } from "@/lib/utils";

/**
 * Graf návratnosti (vlastní SVG). Jedna čára: kumulativní čistý výsledek,
 * tedy ušetřená práce minus cena a správa. Začíná na minus ceně, pod nulou
 * je „splácíte cenu“ (teplá barva), nad nulou „čistý zisk“ (akcent).
 * Průsečík s nulou je návratnost. Měsíc se vybírá myší, dotykem
 * nebo šipkami. Při změně vstupů čára plynule přejde (350 ms, při omezených
 * animacích hned).
 */

const DEFAULT_W = 640;
const PAD = { top: 22, right: 16, bottom: 34, left: 64 };

const czk = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 });
const short = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 });

function axisLabel(value: number): string {
  const sign = value < 0 ? "−" : "";
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${sign}${short.format(abs / 1_000_000)} mil.`;
  if (abs >= 1000) return `${sign}${short.format(abs / 1000)} tis.`;
  return `${sign}${short.format(abs)}`;
}
function money(value: number): string {
  const rounded = Math.round(value / 100) * 100;
  return `${rounded < 0 ? "−" : rounded > 0 ? "+" : ""} ${czk.format(Math.abs(rounded))} Kč`;
}

/** Krok mřížky: „kulaté“ číslo, se kterým rozsah vyjde na 3–5 dílků. */
function tickStep(range: number): number {
  const rough = range / 4;
  const base = 10 ** Math.floor(Math.log10(Math.max(1, rough)));
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (step * base >= rough) return step * base;
  }
  return 10 * base;
}

interface Frame {
  values: number[];
  min: number;
  max: number;
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function useTweenedFrame(target: Frame, reduce: boolean): Frame {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);

  useEffect(() => {
    const from = shownRef.current;
    if (from === target) return;
    const instant = reduce || from.values.length !== target.values.length;
    const controls = animate(0, 1, {
      duration: instant ? 0 : 0.35,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (t) => {
        const next: Frame =
          t >= 1
            ? target
            : {
                min: lerp(from.min, target.min, t),
                max: lerp(from.max, target.max, t),
                values: target.values.map((value, index) =>
                  lerp(from.values[index] ?? value, value, t),
                ),
              };
        shownRef.current = next;
        setShown(next);
      },
    });
    return () => controls.stop();
  }, [target, reduce]);

  return shown;
}

export function BalanceChart({
  series,
  paybackMonths,
  price,
  net,
}: {
  series: BalancePoint[];
  paybackMonths: number | null;
  price: number;
  net: number;
}) {
  const { chart } = cs.calculator;
  const reduce = usePrefersReducedMotion();
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const horizon = Math.max(1, series.length - 1);
  const figureRef = useRef<HTMLElement>(null);
  const [W, setW] = useState(DEFAULT_W);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const element = figureRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setW(Math.max(280, Math.round(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const target = useMemo<Frame>(() => {
    const values = series.map((point) => point.balance);
    const low = Math.min(0, ...values);
    const high = Math.max(0, ...values);
    // Kousek místa nad i pod čarou, ať se nelepí na okraj. Dílky osy jsou
    // jen „kulaté“ násobky uvnitř rozsahu, okraje se na ně nezaokrouhlují.
    const pad = (high - low) * 0.08;
    return { values, min: low - pad, max: high + pad };
  }, [series]);
  const shown = useTweenedFrame(target, reduce);

  const H = W < 480 ? 240 : 300;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (month: number) => PAD.left + (month / horizon) * plotW;
  const y = (value: number) =>
    PAD.top + ((shown.max - value) / (shown.max - shown.min || 1)) * plotH;
  const zeroY = y(0);

  const points = shown.values.map(
    (value, index) => `${x(index).toFixed(2)},${y(value).toFixed(2)}`,
  );
  const linePath = `M${points.join(" L")}`;
  const areaPath = `${linePath} L${x(horizon).toFixed(2)},${zeroY.toFixed(2)} L${x(0).toFixed(2)},${zeroY.toFixed(2)} Z`;

  const step = tickStep(target.max - target.min);
  const ticks: number[] = [];
  for (
    let tick = Math.ceil(target.min / step) * step;
    tick <= target.max + 0.001;
    tick += step
  )
    ticks.push(tick);
  const monthStep = W < 480 ? 12 : 6;
  const monthTicks = Array.from(
    { length: Math.floor(horizon / monthStep) + 1 },
    (_, index) => index * monthStep,
  );

  const month = active ?? horizon;
  const shownValue =
    shown.values[month] ?? shown.values[shown.values.length - 1];
  const exactValue =
    target.values[month] ?? target.values[target.values.length - 1];

  const payback =
    paybackMonths !== null && paybackMonths <= horizon
      ? { x: x(paybackMonths), y: zeroY }
      : null;
  // Popisek bodu návratnosti nesmí utéct z grafu vpravo.
  const paybackLabelLeft = payback !== null && payback.x > W - PAD.right - 70;

  const valueText = chart.valueText(month, money(exactValue));
  const description = chart.description(
    horizon,
    `${czk.format(price)} Kč`,
    `${czk.format(Math.round(net))} Kč`,
    money(target.values[target.values.length - 1]),
  );

  const monthFromPointer = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const viewX = ((event.clientX - rect.left) / rect.width) * W;
    const value = Math.round(((viewX - PAD.left) / plotW) * horizon);
    return Math.min(horizon, Math.max(0, value));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 6,
      PageDown: -6,
    };
    let next: number | null = null;
    if (event.key in keys) next = month + keys[event.key];
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = horizon;
    if (next === null) return;
    event.preventDefault();
    setActive(Math.min(horizon, Math.max(0, next)));
  };

  const textProps = {
    fill: "var(--ink-muted)",
    fontFamily: "var(--font-jetbrains), monospace",
    fontSize: 11,
  } as const;

  return (
    <figure ref={figureRef}>
      {/* Stav pro vybraný měsíc */}
      <div
        className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"
        aria-hidden="true"
      >
        <p className="font-mono text-[0.78rem] text-ink">
          {chart.after(month)}
        </p>
        <p className="flex items-baseline gap-3">
          <span className="text-[0.8rem] text-ink-muted">{chart.balance}</span>
          <span
            className={cn(
              "font-mono text-[1.15rem] font-semibold whitespace-nowrap tabular sm:text-[1.25rem]",
              shownValue < 0 ? "text-warn-ink" : "text-accent-strong",
            )}
          >
            {money(shownValue)}
          </span>
        </p>
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label={chart.sliderLabel}
        aria-valuemin={0}
        aria-valuemax={horizon}
        aria-valuenow={month}
        aria-valuetext={valueText}
        aria-describedby={`${uid}-desc`}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => setActive(monthFromPointer(event))}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" || event.buttons > 0)
            setActive(monthFromPointer(event));
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActive(null);
        }}
        onBlur={() => setActive(null)}
        className="cursor-crosshair touch-pan-y rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden="true"
          className="block h-auto w-full overflow-visible select-none"
        >
          <defs>
            <clipPath id={`${uid}-above`}>
              <rect x={0} y={0} width={W} height={Math.max(0, zeroY)} />
            </clipPath>
            <clipPath id={`${uid}-below`}>
              <rect x={0} y={zeroY} width={W} height={Math.max(0, H - zeroY)} />
            </clipPath>
          </defs>

          {/* Účetní linkování jako mřížka */}
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke={tick === 0 ? "var(--ink)" : "var(--rule)"}
                strokeOpacity={tick === 0 ? 0.55 : 1}
                strokeWidth={tick === 0 ? 1.25 : 0.75}
              />
              <text
                x={PAD.left - 10}
                y={y(tick) + 4}
                textAnchor="end"
                {...textProps}
              >
                {tick === 0 ? "0" : axisLabel(tick)}
              </text>
            </g>
          ))}
          <text
            x={PAD.left - 10}
            y={PAD.top - 10}
            textAnchor="end"
            {...textProps}
          >
            {chart.axisUnit}
          </text>
          {monthTicks.map((tick) => (
            <text
              key={tick}
              x={x(tick)}
              y={H - PAD.bottom + 20}
              textAnchor="middle"
              {...textProps}
            >
              {tick}
            </text>
          ))}
          <text
            x={W - PAD.right}
            y={H - 2}
            textAnchor="end"
            fill="var(--ink-muted)"
            fontFamily="var(--font-manrope), sans-serif"
            fontSize={11}
          >
            {chart.axisMonths}
          </text>

          {/* Plocha: pod nulou splácíte cenu, nad nulou čistý zisk */}
          <path
            d={areaPath}
            fill="var(--warn-soft)"
            clipPath={`url(#${uid}-below)`}
          />
          <path
            d={areaPath}
            fill="var(--accent-soft)"
            clipPath={`url(#${uid}-above)`}
          />
          <path
            d={linePath}
            fill="none"
            stroke="var(--warn)"
            strokeWidth={2.25}
            strokeLinejoin="round"
            clipPath={`url(#${uid}-below)`}
          />
          <path
            d={linePath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2.5}
            strokeLinejoin="round"
            clipPath={`url(#${uid}-above)`}
          />

          {/* Start: cena aplikace. Při rychlé návratnosti by se překryl s „vráceno“. */}
          {paybackMonths === null || paybackMonths >= 4 ? (
            <text
              x={x(0) + 8}
              y={y(shown.values[0] ?? 0) + 16}
              fill="var(--warn-ink)"
              fontFamily="var(--font-manrope), sans-serif"
              fontSize={11}
            >
              {chart.start}
            </text>
          ) : null}

          {payback ? (
            <g>
              <line
                x1={payback.x}
                x2={payback.x}
                y1={PAD.top}
                y2={H - PAD.bottom}
                stroke="var(--accent)"
                strokeOpacity={0.35}
                strokeDasharray="2 4"
              />
              <circle
                cx={payback.x}
                cy={payback.y}
                r={5.5}
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth={2.25}
              />
              <text
                x={payback.x + (paybackLabelLeft ? -10 : 10)}
                y={payback.y + 18}
                textAnchor={paybackLabelLeft ? "end" : "start"}
                fill="var(--accent-strong)"
                fontFamily="var(--font-manrope), sans-serif"
                fontSize={12}
                fontWeight={600}
              >
                {chart.paid}
              </text>
            </g>
          ) : null}

          {/* Vybraný měsíc */}
          {active !== null ? (
            <line
              x1={x(month)}
              x2={x(month)}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="var(--ink-muted)"
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          ) : null}
          <circle
            cx={x(month)}
            cy={y(shownValue)}
            r={4.5}
            fill="var(--sheet)"
            stroke={shownValue < 0 ? "var(--warn)" : "var(--accent)"}
            strokeWidth={2}
          />
        </svg>
      </div>

      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[0.82rem] text-ink-muted">
        <span id={`${uid}-desc`} className="sr-only">
          {description}
        </span>
        <span
          className="flex flex-wrap items-center gap-x-5 gap-y-1"
          aria-hidden="true"
        >
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-[2px] bg-warn-soft ring-1 ring-warn/50" />
            {chart.legendInvest}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-[2px] bg-accent-soft ring-1 ring-accent/40" />
            {chart.legendProfit}
          </span>
        </span>
        <span aria-hidden="true">{chart.hint}</span>
      </figcaption>
    </figure>
  );
}
