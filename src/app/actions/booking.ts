"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { Resend } from "resend";
import { site } from "@/config/site";
import { cs } from "@/content/cs";
import { MIN_FILL_MS } from "@/lib/contactSchema";
import {
  CALL_MINUTES,
  bookingSchema,
  endTime,
  formatDayLong,
  pragueToUtc,
  pragueToday,
  type BookingFormInput,
  type BookingResult,
  type SlotsResult,
} from "@/lib/bookingSchema";
import { buildIcs } from "@/lib/ics";
import { escapeHtml, toSingleLine } from "@/lib/escapeHtml";
import { clearSlotsCache, createBooking, fetchFreeSlots } from "@/lib/zakaziq";

/**
 * Rezervace 60minutového hovoru (pokyn zadavatele 2026-12-07).
 *
 * Volné termíny i rezervace řídí kalendář ZakazIQ (`lib/zakaziq.ts`). Web
 * nic neukládá: ověří vstup, pošle rezervaci do ZakazIQ (ten termín znovu
 * ověří pod zámkem a založí Google Meet) a klientovi pošle potvrzení přes
 * Resend s pozvánkou .ics. Stejné zásady jako `contact.ts`: honeypot,
 * minimální doba vyplnění, chyby do logu bez osobních údajů.
 */

const BOOKING_DAYS = 28;

async function visitorIp(): Promise<string | null> {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || list.get("x-real-ip")?.trim() || "";
  return /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : null;
}

export async function getBookingSlots(): Promise<SlotsResult> {
  const days = await fetchFreeSlots(BOOKING_DAYS, await visitorIp());
  if (!days) return { ok: false };
  return { ok: true, today: pragueToday(), days };
}

export async function bookCall(raw: unknown): Promise<BookingResult> {
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, error: "invalid", fieldErrors: {} };
  }

  const parsed = bookingSchema.safeParse(raw);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
    const fieldErrors: Partial<Record<keyof BookingFormInput, string>> = {};
    for (const [key, messages] of Object.entries(flat)) {
      if (messages?.[0]) fieldErrors[key as keyof BookingFormInput] = messages[0];
    }
    return { ok: false, error: "invalid", fieldErrors };
  }
  const data = parsed.data;

  // Honeypot: bot dostane tichý „úspěch“, do kalendáře se nic nezapíše.
  const honeypot = (raw as Record<string, unknown>).website;
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return { ok: true, date: data.date, time: data.time, meetUrl: null, emailSent: true };
  }

  if (!(Date.now() - data.startedAt >= MIN_FILL_MS)) {
    return { ok: false, error: "too-fast" };
  }

  const message = toSingleLine(`Firma: ${data.company}`) + (data.message ? `\n\n${data.message}` : "");
  const result = await createBooking(
    {
      clientName: data.name,
      clientEmail: data.email,
      clientPhone: data.phone,
      date: data.date,
      time: data.time,
      projectType: `Hovor a ukázka dema Prvotky (${CALL_MINUTES} min)`,
      message: message.slice(0, 1000),
    },
    await visitorIp(),
  );

  if (!result.ok) {
    if (result.code === "SLOT_TAKEN") {
      clearSlotsCache();
      return { ok: false, error: "slot-taken" };
    }
    if (result.code === "ALREADY_BOOKED") return { ok: false, error: "already-booked" };
    return { ok: false, error: "server" };
  }
  clearSlotsCache();

  const emailSent = await sendConfirmation({
    bookingId: result.bookingId,
    name: data.name,
    email: data.email,
    date: data.date,
    time: data.time,
    meetUrl: result.meetUrl,
  });

  return { ok: true, date: data.date, time: data.time, meetUrl: result.meetUrl, emailSent };
}

/** Potvrzení klientovi. Selhání rezervaci neruší, návštěvník ho uvidí na obrazovce. */
async function sendConfirmation(input: {
  bookingId: string;
  name: string;
  email: string;
  date: string;
  time: string;
  meetUrl: string | null;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("[booking] Chybí RESEND_API_KEY nebo CONTACT_FROM_EMAIL.");
    return false;
  }

  const t = cs.contact.booking.email;
  const when = `${formatDayLong(input.date)} ${input.time}–${endTime(input.time)}`;
  const where = input.meetUrl ? `${t.meet}: ${input.meetUrl}` : `${t.meet}, ${t.meetPending}`;
  const name = toSingleLine(input.name);

  const text = [
    t.greeting(name),
    "",
    t.intro,
    "",
    `${t.when}: ${when}`,
    `${t.where}: ${where}`,
    "",
    t.agenda,
    "",
    t.change,
    "",
    t.signature,
    `${site.name} · ${site.email} · ${site.phone}`,
  ].join("\n");

  const meetHtml = input.meetUrl
    ? `${escapeHtml(t.meet)}: <a href="${escapeHtml(input.meetUrl)}">${escapeHtml(input.meetUrl)}</a>`
    : escapeHtml(`${t.meet}, ${t.meetPending}`);
  const html = `<div style="font-family:Georgia,serif;font-size:16px;line-height:1.55;color:#1c1a17;max-width:560px">
<p>${escapeHtml(t.greeting(name))}</p>
<p>${escapeHtml(t.intro)}</p>
<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:15px;margin:16px 0">
<tr><th align="left" style="color:#5e5a52">${escapeHtml(t.when)}</th><td>${escapeHtml(when)}</td></tr>
<tr><th align="left" style="color:#5e5a52">${escapeHtml(t.where)}</th><td>${meetHtml}</td></tr>
</table>
<p>${escapeHtml(t.agenda)}</p>
<p>${escapeHtml(t.change)}</p>
<p>${escapeHtml(t.signature)}<br><span style="color:#5e5a52;font-size:14px">${escapeHtml(`${site.name} · ${site.email} · ${site.phone}`)}</span></p>
</div>`;

  const start = pragueToUtc(input.date, input.time);
  const ics = buildIcs({
    uid: `${input.bookingId || crypto.randomUUID()}@${site.domain.replace(/^https?:\/\//, "")}`,
    start,
    end: new Date(start.getTime() + CALL_MINUTES * 60_000),
    summary: t.icsSummary,
    description: input.meetUrl ? `${t.icsDescription}\n${t.meet}: ${input.meetUrl}` : t.icsDescription,
    url: input.meetUrl,
    organizerName: site.ceo,
    organizerEmail: site.email,
  });

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: input.email,
      replyTo: site.email,
      subject: toSingleLine(t.subject(when)).slice(0, 200),
      text,
      html,
      attachments: [{ filename: "hovor-prvotka.ics", content: Buffer.from(ics, "utf-8"), contentType: "text/calendar" }],
    });
    if (error) {
      console.error("[booking] Resend vrátil chybu:", error.name);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[booking] Potvrzení selhalo:", error instanceof Error ? error.name : "unknown");
    return false;
  }
}
