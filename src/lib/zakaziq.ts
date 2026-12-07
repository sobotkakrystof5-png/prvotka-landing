import type { SlotDay } from "./bookingSchema";

/**
 * Rezervace hovoru přes ZakazIQ (CRM zadavatele). Jen pro server: importuje
 * se výhradně ze Server Action `app/actions/booking.ts`, nikdy z klientské
 * komponenty. Klíč `ZAKAZIQ_BOOKING_KEY` nesmí mít prefix `NEXT_PUBLIC_`.
 *
 * - `GET  /api/public/booking/prvotka/slots`  volné 60minutové začátky
 * - `POST /api/public/booking/prvotka`        rezervace + Google Meet
 *
 * Volá server webu, ne prohlížeč, takže CSP (`connect-src`) se nemění.
 * IP návštěvníka jde v `x-visitor-ip`, aby ZakazIQ počítal limit na
 * návštěvníka, ne na výstupní IP Vercelu.
 */

const DEFAULT_API = "https://www.zakaziq.cz";
const TIMEOUT_MS = 8000;

function config(): { base: string; key: string } | null {
  const key = process.env.ZAKAZIQ_BOOKING_KEY;
  if (!key) return null;
  const base = (process.env.ZAKAZIQ_API_URL || DEFAULT_API).replace(/\/+$/, "");
  return { base, key };
}

function headers(key: string, visitorIp: string | null): HeadersInit {
  return {
    "Content-Type": "application/json",
    "x-api-key": key,
    ...(visitorIp ? { "x-visitor-ip": visitorIp } : {}),
  };
}

async function request(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
}

/** Krátká paměť volných termínů na instanci serveru. Rezervace ji maže. */
let slotsCache: { at: number; days: SlotDay[] } | null = null;
const SLOTS_TTL_MS = 30_000;

export function clearSlotsCache(): void {
  slotsCache = null;
}

function isSlotDays(value: unknown): value is SlotDay[] {
  return (
    Array.isArray(value) &&
    value.every(
      (day) =>
        typeof day === "object" &&
        day !== null &&
        typeof (day as SlotDay).date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test((day as SlotDay).date) &&
        Array.isArray((day as SlotDay).times) &&
        (day as SlotDay).times.every((time) => typeof time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)),
    )
  );
}

export async function fetchFreeSlots(days: number, visitorIp: string | null): Promise<SlotDay[] | null> {
  const cfg = config();
  if (!cfg) {
    console.error("[zakaziq] Chybí ZAKAZIQ_BOOKING_KEY.");
    return null;
  }
  if (slotsCache && Date.now() - slotsCache.at < SLOTS_TTL_MS) return slotsCache.days;

  const url = `${cfg.base}/api/public/booking/prvotka/slots?days=${days}`;
  // Čtení je bezpečné zopakovat: jeden další pokus při síťové chybě nebo 5xx.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await request(url, { method: "GET", headers: headers(cfg.key, visitorIp) });
      if (res.status >= 500 && attempt === 0) continue;
      if (!res.ok) {
        console.error("[zakaziq] Volné termíny: HTTP", res.status);
        return null;
      }
      const json = (await res.json().catch(() => null)) as { success?: boolean; slots?: unknown } | null;
      if (!json?.success || !isSlotDays(json.slots)) {
        console.error("[zakaziq] Volné termíny: neočekávaná odpověď.");
        return null;
      }
      const sorted = json.slots
        .filter((day) => day.times.length > 0)
        .map((day) => ({ date: day.date, times: [...day.times].sort() }))
        .sort((a, b) => a.date.localeCompare(b.date));
      slotsCache = { at: Date.now(), days: sorted };
      return sorted;
    } catch (error) {
      if (attempt === 0) continue;
      console.error("[zakaziq] Volné termíny: síťová chyba", error instanceof Error ? error.name : "unknown");
    }
  }
  return null;
}

export type BookingPayload = {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  time: string;
  projectType: string;
  message: string;
};

export type BookingResponse =
  | { ok: true; bookingId: string; meetUrl: string | null }
  | { ok: false; code: "SLOT_TAKEN" | "ALREADY_BOOKED" | "VALIDATION_ERROR" | "RATE_LIMITED" | "SERVER" };

/**
 * Rezervace se neopakuje: druhý pokus po síťové chybě by mohl založit druhou
 * schůzku (ZakazIQ by ho sice odmítl jako ALREADY_BOOKED, ale návštěvník by
 * dostal chybu místo potvrzení).
 */
export async function createBooking(payload: BookingPayload, visitorIp: string | null): Promise<BookingResponse> {
  const cfg = config();
  if (!cfg) {
    console.error("[zakaziq] Chybí ZAKAZIQ_BOOKING_KEY.");
    return { ok: false, code: "SERVER" };
  }
  try {
    const res = await request(`${cfg.base}/api/public/booking/prvotka`, {
      method: "POST",
      headers: headers(cfg.key, visitorIp),
      body: JSON.stringify({ ...payload, source: "prvotka_web" }),
    });
    const json = (await res.json().catch(() => null)) as {
      success?: boolean;
      code?: string;
      bookingId?: string;
      meetUrl?: string | null;
    } | null;

    if (res.ok && json?.success) {
      const meetUrl = typeof json.meetUrl === "string" && json.meetUrl.startsWith("https://meet.google.com/") ? json.meetUrl : null;
      return { ok: true, bookingId: String(json.bookingId ?? ""), meetUrl };
    }
    const code = json?.code;
    if (code === "SLOT_TAKEN" || code === "ALREADY_BOOKED" || code === "VALIDATION_ERROR" || code === "RATE_LIMITED") {
      return { ok: false, code };
    }
    console.error("[zakaziq] Rezervace: HTTP", res.status, code ?? "bez kódu");
    return { ok: false, code: "SERVER" };
  } catch (error) {
    console.error("[zakaziq] Rezervace: síťová chyba", error instanceof Error ? error.name : "unknown");
    return { ok: false, code: "SERVER" };
  }
}

// ─── Poptávka z kontaktního formuláře ───────────────────────────────────────
//
// `POST /api/public/prvotka-leads` založí v ZakazIQ nepotvrzenou zakázku
// v inboxu Poptávky (/dashboard/poptavky), kde ji zadavatel schválí nebo
// zamítne. Bez termínu, do kalendáře nic nejde. Vlastní klíč
// `ZAKAZIQ_LEAD_KEY` (v ZakazIQ `PRVOTKA_LEAD_WEBHOOK_SECRET`), oddělený od
// klíče rezervací, v hlavičce `x-prvotka-lead-signature`.

export type LeadPayload = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export type LeadResponse = { ok: true } | { ok: false; code: "NOT_CONFIGURED" | "VALIDATION_ERROR" | "RATE_LIMITED" | "SERVER" };

/**
 * Bez opakování: endpoint nemá idempotenční klíč, druhý pokus po síťové
 * chybě by mohl založit dvě stejné poptávky. Záloha je e-mail z `contact.ts`.
 */
export async function sendLead(payload: LeadPayload): Promise<LeadResponse> {
  const key = process.env.ZAKAZIQ_LEAD_KEY;
  if (!key) return { ok: false, code: "NOT_CONFIGURED" };
  const base = (process.env.ZAKAZIQ_API_URL || DEFAULT_API).replace(/\/+$/, "");
  try {
    const res = await request(`${base}/api/public/prvotka-leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-prvotka-lead-signature": key },
      body: JSON.stringify({
        section: "prvotka",
        source: "web_contact_form",
        ...payload,
        createdAt: new Date().toISOString(),
      }),
    });
    if (res.ok) return { ok: true };
    const json = (await res.json().catch(() => null)) as { code?: string } | null;
    const code = json?.code;
    console.error("[zakaziq] Poptávka: HTTP", res.status, code ?? "bez kódu");
    if (code === "VALIDATION_ERROR" || code === "RATE_LIMITED") return { ok: false, code };
    return { ok: false, code: "SERVER" };
  } catch (error) {
    console.error("[zakaziq] Poptávka: síťová chyba", error instanceof Error ? error.name : "unknown");
    return { ok: false, code: "SERVER" };
  }
}
