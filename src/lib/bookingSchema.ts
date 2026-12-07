import { z } from "zod";
import { contactSchema } from "./contactSchema";

// Bez JIT: Zod jinak zkouší `new Function` a striktní CSP (bez unsafe-eval) to nahlásí jako porušení.
z.config({ jitless: true });

/**
 * Rezervace 60minutového hovoru (Google Meet). Jedno schéma pro klienta
 * i server. Volné termíny dodává ZakazIQ, server rezervaci ověří znovu
 * pod zámkem, takže `date` a `time` se tu kontrolují jen tvarem.
 */

export const CALL_MINUTES = 60;

const base = contactSchema.shape;

export const bookingSchema = z.object({
  name: base.name,
  company: base.company,
  email: base.email,
  phone: base.phone,
  message: z.string().trim().max(800, { error: "Zpráva může mít nejvýš 800 znaků." }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Vyberte prosím den." }),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: "Vyberte prosím čas." }),
  /** Okamžik, kdy se formulář zobrazil (ms). Kontrola minimální doby vyplnění. */
  startedAt: z.number().int().nonnegative(),
});

export type BookingFormInput = z.input<typeof bookingSchema>;
export type BookingFormData = z.output<typeof bookingSchema>;

/** Den s volnými začátky hovoru, pražský čas. */
export type SlotDay = { date: string; times: string[] };

export type SlotsResult = { ok: true; today: string; days: SlotDay[] } | { ok: false };

export type BookingResult =
  | { ok: true; date: string; time: string; meetUrl: string | null; emailSent: boolean }
  | { ok: false; error: "invalid"; fieldErrors: Partial<Record<keyof BookingFormInput, string>> }
  | { ok: false; error: "too-fast" | "slot-taken" | "already-booked" | "server" };

/** „14:00“ → „15:00“ po délce hovoru. */
export function endTime(time: string, minutes = CALL_MINUTES): string {
  const total = Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) + minutes;
  const hours = Math.floor(total / 60) % 24;
  return `${String(hours).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** Den 'YYYY-MM-DD' jako Date v poledne UTC: den v týdnu a měsíc bez posunu časové zóny. */
export function dayAsDate(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

/** Posun dne o `days` dní, výsledek 'YYYY-MM-DD'. */
export function addDays(date: string, days: number): string {
  const value = dayAsDate(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** Index dne v týdnu od pondělí (0) do neděle (6). */
export function mondayIndex(date: string): number {
  return (dayAsDate(date).getUTCDay() + 6) % 7;
}

/** „středa 9. prosince“ */
export function formatDayLong(date: string): string {
  return new Intl.DateTimeFormat("cs-CZ", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    dayAsDate(date),
  );
}

/** Pražské datum a čas → okamžik v UTC. Počítá s letním i zimním časem. */
export function pragueToUtc(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  let guess = wall;
  for (let i = 0; i < 2; i++) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Prague",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(new Date(guess));
    const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    const shown = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
    guess += wall - shown;
  }
  return new Date(guess);
}

/** Dnešní datum v Praze, 'YYYY-MM-DD'. */
export function pragueToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" }).format(now);
}
