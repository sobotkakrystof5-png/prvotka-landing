import { describe, expect, it } from "vitest";
import {
  DEFAULT_INPUT,
  INVOICE_STOPS,
  clampInput,
  computeSavings,
  nearestStopIndex,
} from "./savings";

const PRICING = { price: 35000, monthlyFee: 1499 };

describe("cena minuty účetní", () => {
  it("42 500 Kč hrubého → 56 865 Kč náklad → 406 Kč/h → 6,77 Kč/min → 13,54 Kč za 2 minuty", () => {
    const result = computeSavings(DEFAULT_INPUT, PRICING);
    expect(result.employerCost).toBeCloseTo(56865, 0);
    expect(result.hourlyCost).toBeCloseTo(406.18, 2);
    expect(result.minuteCost).toBeCloseTo(6.77, 2);
    expect(result.savingPerInvoice).toBeCloseTo(13.54, 2);
  });
});

describe("návratnost", () => {
  it("výchozích 500 faktur: 6 770 Kč měsíčně, po správě 5 271 Kč, návratnost 6,6 měsíce", () => {
    const result = computeSavings(DEFAULT_INPUT, PRICING);
    expect(DEFAULT_INPUT.invoicesPerMonth).toBe(500);
    expect(result.grossPerMonth).toBeCloseTo(6769.65, 1);
    expect(result.netPerMonth).toBeCloseTo(5270.65, 1);
    expect(result.paybackMonths).toBeCloseTo(6.64, 2);
    expect(result.hoursSavedPerMonth).toBeCloseTo(16.67, 2);
  });

  it("1 000 faktur: 13 539 Kč měsíčně, po správě 12 040 Kč, návratnost 2,9 měsíce", () => {
    const result = computeSavings({ ...DEFAULT_INPUT, invoicesPerMonth: 1000 }, PRICING);
    expect(result.grossPerMonth).toBeCloseTo(13539.3, 1);
    expect(result.netPerMonth).toBeCloseTo(12040.3, 1);
    expect(result.paybackMonths).toBeCloseTo(2.91, 2);
    expect(result.hoursSavedPerMonth).toBeCloseTo(33.33, 2);
  });

  it("když úspora nepokryje správu, návratnost není", () => {
    const result = computeSavings({ invoicesPerMonth: 300, grossSalary: 30000, minutesSaved: 1 }, PRICING);
    expect(result.netPerMonth).toBeLessThan(0);
    expect(result.paybackMonths).toBeNull();
  });

  it("graf začíná na −ceně a protne nulu v bodě návratnosti", () => {
    const result = computeSavings(DEFAULT_INPUT, PRICING);
    expect(result.series[0].balance).toBe(-35000);
    expect(result.series).toHaveLength(37);
    const payback = result.paybackMonths!;
    expect(-35000 + result.netPerMonth * payback).toBeCloseTo(0, 6);
    expect(result.netOverHorizon).toBeCloseTo(result.series[36].balance, 6);
  });

  it("správu pokryje už zhruba 111 faktur měsíčně", () => {
    const result = computeSavings(DEFAULT_INPUT, PRICING);
    expect(result.breakEvenInvoices).toBeCloseTo(110.7, 1);
  });
});

describe("vstupy", () => {
  it("clampInput omezí hodnoty na rozsah", () => {
    expect(clampInput({ invoicesPerMonth: 50, grossSalary: 1e6, minutesSaved: Number.NaN })).toEqual({
      invoicesPerMonth: 300,
      grossSalary: 80000,
      minutesSaved: 1,
    });
  });

  it("zastávky posuvníku jsou rostoucí a obsahují 300, 1 000, 3 000 a 10 000", () => {
    for (let index = 1; index < INVOICE_STOPS.length; index += 1) {
      expect(INVOICE_STOPS[index]).toBeGreaterThan(INVOICE_STOPS[index - 1]);
    }
    for (const value of [300, 500, 1000, 3000, 10000]) expect(INVOICE_STOPS).toContain(value);
  });

  it("nearestStopIndex najde nejbližší zastávku", () => {
    expect(INVOICE_STOPS[nearestStopIndex(INVOICE_STOPS, 1040)]).toBe(1000);
    expect(INVOICE_STOPS[nearestStopIndex(INVOICE_STOPS, 9999)]).toBe(10000);
  });
});
