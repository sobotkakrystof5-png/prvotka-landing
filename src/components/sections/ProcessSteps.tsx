"use client";

import { useRef } from "react";
import { cs } from "@/content/cs";
import { RichText } from "@/components/motifs/RichText";
import { useOneShotTimeline } from "@/lib/useOneShotTimeline";
import { cn } from "@/lib/utils";

/**
 * Kroky „Přijít → Pochopit → Postavit → Spustit“ v sekci Na míru. Sloveso je
 * hlavní nositel sdělení, u každého kroku štítek „děláme my“. Při prvním vstupu
 * do viewportu se kroky odhalí jeden po druhém a šipka se dokreslí k dalšímu.
 * Jeden běh, pak klid. Server a `prefers-reduced-motion` vykreslí všechny kroky.
 */
const START = 0.15; // s, i první krok se odhalí až po vstupu do viewportu
const STEP_GAP = 0.6; // s mezi kroky
const END = START + STEP_GAP * 3 + 0.6;

const pad = (n: number) => String(n).padStart(2, "0");

export function ProcessSteps() {
  const { custom } = cs;
  const ref = useRef<HTMLOListElement>(null);
  const { time, status } = useOneShotTimeline(ref, END, 0.35);
  // Při návratu na začátek po hydrataci bez přechodu, ať kroky nemizí animovaně.
  const animate = status !== "idle";
  const last = custom.steps.length - 1;

  return (
    <ol ref={ref} className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-x-6">
      {custom.steps.map((step, index) => {
        const shown = time >= START + index * STEP_GAP;
        const linked = time >= START + index * STEP_GAP + STEP_GAP * 0.35;
        return (
          <li
            key={step.title}
            className={cn(
              "flex flex-col",
              animate && "transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none",
              shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
            )}
          >
            <div aria-hidden="true" className="flex items-center gap-3">
              <span className="font-mono text-sm text-accent tabular">{pad(index + 1)}</span>
              {index < last ? (
                <span
                  className={cn(
                    "hidden flex-1 origin-left items-center text-ink-muted/50 lg:flex",
                    animate && "transition-[scale,opacity] duration-500 ease-out motion-reduce:transition-none",
                    linked ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
                  )}
                >
                  <span className="h-px flex-1 bg-current" />
                  <svg viewBox="0 0 8 12" className="h-3 w-2 shrink-0">
                    <path d="M1 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              ) : null}
            </div>
            <p className="mt-2 font-heading text-[2.5rem] leading-none tracking-[-0.02em] text-accent lg:text-[2.6rem] xl:text-[3.1rem]">
              {step.title}
            </p>
            <p className="mt-4 mb-4 max-w-[30ch] leading-snug text-ink-muted">
              <RichText text={step.text} />
            </p>
            <p className="mt-auto inline-flex items-center gap-2 self-start rounded-sm border border-accent/30 bg-accent-soft/60 px-2 py-1 font-mono text-xs text-accent-strong">
              <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0">
                <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              {custom.stepOwner}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
