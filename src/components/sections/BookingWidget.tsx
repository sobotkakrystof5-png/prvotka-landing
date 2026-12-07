"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, CheckIcon, LoaderIcon } from "lucide-react";
import { site } from "@/config/site";
import { cs } from "@/content/cs";
import {
  addDays,
  bookingSchema,
  dayAsDate,
  endTime,
  formatDayLong,
  mondayIndex,
  type BookingFormData,
  type BookingFormInput,
  type BookingResult,
  type SlotDay,
} from "@/lib/bookingSchema";
import { cn } from "@/lib/utils";
import { bookCall, getBookingSlots } from "@/app/actions/booking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "./ContactForm";

/**
 * Rezervace 60minutového hovoru. Tři kroky na jednom listu:
 * 1. den a čas (jen volné termíny z kalendáře ZakazIQ),
 * 2. údaje,
 * 3. potvrzení s odkazem na Google Meet.
 *
 * Kalendář je mřížka po týdnech jako řádky účetní knihy. Mezi dny s volným
 * časem se chodí šipkami (jedna zarážka tabulátoru pro celou mřížku).
 */

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; today: string; days: SlotDay[] };
type Step = "pick" | "details" | "done";
type Done = Extract<BookingResult, { ok: true }> & { email: string };
type ErrorKind = Exclude<BookingResult, { ok: true }>["error"];

const WEEKS = 5;

const defaults: BookingFormInput = {
  name: "",
  company: "",
  email: "",
  phone: "",
  message: "",
  date: "",
  time: "",
  startedAt: 0,
};

export function BookingWidget({ onWriteMessage }: { onWriteMessage: () => void }) {
  const t = cs.contact.booking;
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [step, setStep] = useState<Step>("pick");
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [errorKind, setErrorKind] = useState<ErrorKind | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusOnStep = useRef(false);
  // Rozepsané údaje přežijí návrat k výběru termínu (i po „termín obsazený“).
  const [draft, setDraft] = useState<Partial<BookingFormInput>>({});

  const fetchSlots = useCallback(async () => {
    setLoad({ state: "loading" });
    const result = await getBookingSlots().catch(() => ({ ok: false as const }));
    if (!result.ok) {
      setLoad({ state: "error" });
      return;
    }
    setLoad({ state: "ready", today: result.today, days: result.days });
    // Vybraný den, který mezitím zmizel, se zruší.
    setDay((current) => (current && result.days.some((d) => d.date === current) ? current : null));
    setTime(null);
  }, []);

  useEffect(() => {
    // Načtení volných termínů z ZakazIQ při zobrazení (externí systém).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchSlots();
  }, [fetchSlots]);

  // Po přechodu mezi kroky jde fokus na nadpis nového kroku (ne při prvním vykreslení).
  useEffect(() => {
    if (focusOnStep.current) headingRef.current?.focus();
    focusOnStep.current = true;
  }, [step]);

  const goPick = (keepError = false) => {
    if (!keepError) setErrorKind(null);
    setStep("pick");
  };

  if (step === "done" && done) {
    return (
      <SuccessView done={done} headingRef={headingRef} />
    );
  }

  if (step === "details" && day && time) {
    return (
      <DetailsStep
        day={day}
        time={time}
        headingRef={headingRef}
        draft={draft}
        onBack={(values) => {
          setDraft(values);
          goPick();
        }}
        onResult={(result, values) => {
          if (result.ok) {
            setErrorKind(null);
            setDraft({});
            setDone({ ...result, email: values.email ?? "" });
            setStep("done");
            return;
          }
          if (result.error === "slot-taken") {
            setDraft(values);
            setErrorKind("slot-taken");
            setTime(null);
            void fetchSlots();
            goPick(true);
          }
        }}
      />
    );
  }

  const selected = load.state === "ready" ? load.days.find((d) => d.date === day) : undefined;

  return (
    <div className="flex min-h-[34rem] flex-col">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 ref={headingRef} tabIndex={-1} className="type-label text-ink outline-none">
          {t.title}
        </h3>
        <p className="font-mono text-[0.78rem] text-ink-muted">{t.meta.join(" · ")}</p>
      </div>

      {errorKind === "slot-taken" ? (
        <div role="alert" className="mb-5 rounded-sm border border-error bg-sheet px-4 py-3 text-[0.92rem] text-ink">
          {t.errors.slotTaken}
        </div>
      ) : null}

      {load.state === "loading" ? (
        <div aria-busy="true" className="flex flex-1 flex-col">
          <p className="type-label flex items-center gap-2">
            <LoaderIcon aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
            {t.loading}
          </p>
          <div aria-hidden="true" className="mt-6 grid grid-cols-7 gap-1.5">
            {Array.from({ length: WEEKS * 7 }, (_, index) => (
              <span key={index} className="aspect-square rounded-sm bg-paper-deep/60 sm:aspect-[5/4]" />
            ))}
          </div>
        </div>
      ) : null}

      {load.state === "error" ? (
        <div role="alert" className="flex flex-1 flex-col items-start gap-4">
          <p className="text-ink">{t.loadError}</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => void fetchSlots()}>
              {t.retry}
            </Button>
            <Button variant="ghost" onClick={onWriteMessage}>
              {t.orMessage}
            </Button>
          </div>
        </div>
      ) : null}

      {load.state === "ready" && load.days.length === 0 ? (
        <div className="flex flex-1 flex-col items-start gap-4">
          <p className="max-w-[46ch] text-ink">{t.empty}</p>
          <Button onClick={onWriteMessage}>{cs.contact.tabs.message}</Button>
        </div>
      ) : null}

      {load.state === "ready" && load.days.length > 0 ? (
        <>
          <DayGrid
            today={load.today}
            days={load.days}
            selected={day}
            onSelect={(date) => {
              setDay(date);
              setTime(null);
              setErrorKind(null);
            }}
          />

          <div className="mt-7 min-h-[7.5rem]">
            {selected ? (
              <fieldset>
                <legend className="mb-3 text-[0.95rem] font-semibold">{t.timesFor(formatDayLong(selected.date))}</legend>
                <div role="radiogroup" aria-label={t.timesFor(formatDayLong(selected.date))} className="flex flex-wrap gap-2">
                  {selected.times.map((value) => (
                    <label key={value} className="relative">
                      <input
                        type="radio"
                        name="booking-time"
                        value={value}
                        checked={time === value}
                        onChange={() => setTime(value)}
                        className="peer visually-hidden"
                      />
                      <span
                        className={cn(
                          "inline-flex h-10 cursor-pointer items-center rounded-sm border border-field-border bg-sheet px-3.5 font-mono text-[0.88rem] font-semibold text-ink tabular transition-colors select-none hover:border-ink",
                          "peer-checked:border-accent peer-checked:bg-accent peer-checked:text-sheet",
                          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                        )}
                      >
                        {value}–{endTime(value)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <p className="text-[0.95rem] text-ink-muted">{t.pickDay}</p>
            )}
          </div>

          <div className="mt-auto pt-6">
            <Button
              size="lg"
              className="min-w-[13rem]"
              disabled={!day || !time}
              onClick={() => {
                setErrorKind(null);
                setStep("details");
              }}
            >
              {t.continue}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}

/* ───────────────────────── Mřížka dnů ───────────────────────── */

function DayGrid({
  today,
  days,
  selected,
  onSelect,
}: {
  today: string;
  days: SlotDay[];
  selected: string | null;
  onSelect: (date: string) => void;
}) {
  const t = cs.contact.booking;
  const free = useMemo(() => new Map(days.map((d) => [d.date, d.times.length])), [days]);
  const available = useMemo(() => days.map((d) => d.date), [days]);
  const refs = useRef(new Map<string, HTMLButtonElement>());

  // Mřížka začíná pondělím týdne s dneškem, má tolik týdnů, kolik pokryje poslední volný den (max 5).
  const start = addDays(today, -mondayIndex(today));
  const last = available[available.length - 1] ?? today;
  const span = Math.round((dayAsDate(last).getTime() - dayAsDate(start).getTime()) / 864e5) + 1;
  const weeks = Math.min(WEEKS, Math.max(4, Math.ceil(span / 7)));
  const cells = Array.from({ length: weeks * 7 }, (_, index) => addDays(start, index));

  const tabStop = selected && free.has(selected) ? selected : available[0];
  const monthShort = new Intl.DateTimeFormat("cs-CZ", { month: "short", timeZone: "UTC" });

  const move = (from: string, key: string) => {
    const index = available.indexOf(from);
    let target: string | undefined;
    if (key === "ArrowRight") target = available[index + 1];
    else if (key === "ArrowLeft") target = available[index - 1];
    else if (key === "Home") target = available[0];
    else if (key === "End") target = available[available.length - 1];
    else if (key === "ArrowDown" || key === "ArrowUp") {
      // Nejbližší volný den kolem stejného dne o týden dál / dřív.
      const goal = dayAsDate(addDays(from, key === "ArrowDown" ? 7 : -7)).getTime();
      const candidates = available.filter((date) => (key === "ArrowDown" ? date > from : date < from));
      target = candidates.sort(
        (a, b) => Math.abs(dayAsDate(a).getTime() - goal) - Math.abs(dayAsDate(b).getTime() - goal),
      )[0];
    }
    if (target) {
      refs.current.get(target)?.focus();
      return true;
    }
    return false;
  };

  const monthLong = new Intl.DateTimeFormat("cs-CZ", { month: "long", year: "numeric", timeZone: "UTC" });
  const firstMonth = monthLong.format(dayAsDate(cells[0]));
  const lastMonth = monthLong.format(dayAsDate(cells[cells.length - 1]));
  const range = firstMonth === lastMonth ? firstMonth : `${firstMonth} – ${lastMonth}`;

  return (
    <div>
      <p className="mb-3 font-heading text-[1.15rem] leading-tight first-letter:uppercase">{range}</p>
      <div aria-hidden="true" className="grid grid-cols-7 gap-1.5 pb-2">
        {t.weekdays.map((name) => (
          <span key={name} className="type-label text-center">
            {name}
          </span>
        ))}
      </div>
      <div role="group" aria-label={t.calendarLabel} className="grid grid-cols-7 gap-1.5 border-t border-rule pt-2">
        {cells.map((date, index) => {
          const count = free.get(date) ?? 0;
          const isSelected = date === selected;
          const dayNumber = Number(date.slice(8, 10));
          const showMonth = dayNumber === 1 && index > 0;
          const isToday = date === today;
          const label = `${formatDayLong(date)}, ${count > 0 ? t.freeCount(count) : t.noFree}`;

          const content = (
            <>
              <span className={cn("font-mono text-[0.95rem] tabular sm:text-[1.05rem]", isToday && "underline decoration-accent decoration-2 underline-offset-4")}>
                {dayNumber}
              </span>
              {showMonth ? (
                <span className="font-mono text-[0.62rem] uppercase leading-none tracking-wide opacity-70">
                  {monthShort.format(dayAsDate(date)).replace(".", "")}
                </span>
              ) : count > 0 ? (
                <span aria-hidden="true" className={cn("h-[3px] w-3 rounded-full", isSelected ? "bg-sheet" : "bg-accent")} />
              ) : null}
            </>
          );

          if (count === 0) {
            return (
              <span
                key={date}
                aria-label={label}
                role="img"
                className="flex aspect-square flex-col items-center justify-center gap-1 rounded-sm text-ink-muted/55 sm:aspect-[5/4]"
              >
                {content}
              </span>
            );
          }

          return (
            <button
              key={date}
              ref={(node) => {
                if (node) refs.current.set(date, node);
                else refs.current.delete(date);
              }}
              type="button"
              tabIndex={date === tabStop ? 0 : -1}
              aria-pressed={isSelected}
              aria-label={label}
              onClick={() => onSelect(date)}
              onKeyDown={(event) => {
                if (move(date, event.key)) event.preventDefault();
              }}
              className={cn(
                "flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border text-ink transition-colors sm:aspect-[5/4]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                isSelected ? "border-accent bg-accent text-sheet" : "border-field-border bg-sheet hover:border-ink",
              )}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── Údaje ───────────────────────── */

function DetailsStep({
  day,
  time,
  headingRef,
  draft,
  onBack,
  onResult,
}: {
  day: string;
  time: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  draft: Partial<BookingFormInput>;
  onBack: (values: Partial<BookingFormInput>) => void;
  onResult: (result: BookingResult, values: Partial<BookingFormInput>) => void;
}) {
  const t = cs.contact.booking;
  const { form } = cs.contact;
  const [errorKind, setErrorKind] = useState<ErrorKind | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    setFocus,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormInput, unknown, BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { ...defaults, ...draft, date: day, time },
    mode: "onTouched",
    shouldFocusError: true,
  });

  useEffect(() => {
    setValue("startedAt", Date.now());
  }, [setValue]);

  const messageLength = (useWatch({ control, name: "message" }) ?? "").length;

  const onSubmit = async (data: BookingFormData, event?: React.BaseSyntheticEvent) => {
    setErrorKind(null);
    const formElement = event?.target instanceof HTMLFormElement ? event.target : null;
    const website = formElement ? String(new FormData(formElement).get("website") ?? "") : "";
    const result = await bookCall({ ...data, website }).catch(
      (): BookingResult => ({ ok: false, error: "server" }),
    );
    if (result.ok || result.error === "slot-taken") {
      onResult(result, getValues());
      return;
    }
    setErrorKind(result.error);
    if (result.error === "invalid") {
      const entries = Object.entries(result.fieldErrors) as [keyof BookingFormInput, string][];
      entries.forEach(([field, message]) => setError(field, { type: "server", message }));
      const first = entries.find(([field]) => field !== "date" && field !== "time" && field !== "startedAt");
      if (first) setFocus(first[0]);
    }
  };

  const errorText =
    errorKind === "invalid"
      ? form.errors.invalid
      : errorKind === "too-fast"
        ? form.errors.tooFast
        : errorKind === "already-booked"
          ? t.errors.alreadyBooked
          : form.errors.server;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-[34rem] flex-col">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-rule bg-paper px-4 py-3">
        <div>
          <p className="type-label">{t.chosen}</p>
          <p className="mt-1 font-heading text-[1.15rem] leading-snug first-letter:uppercase">
            {formatDayLong(day)}, <span className="font-mono text-[1rem] tabular">{time}–{endTime(time)}</span>
          </p>
          <p className="mt-0.5 text-[0.85rem] text-ink-muted">{t.meta.slice(0, 2).join(" · ")}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => onBack(getValues())}>
          <ArrowLeftIcon aria-hidden="true" />
          {t.change}
        </Button>
      </div>

      <h3 ref={headingRef} tabIndex={-1} className="type-label mb-5 text-ink outline-none">
        {t.detailsTitle}
      </h3>

      {errorKind ? (
        <div role="alert" className="mb-6 rounded-sm border border-error bg-sheet px-4 py-3 text-[0.92rem] text-ink">
          <p className="font-semibold text-error">{form.errors.title}</p>
          <p className="mt-1">
            {errorText}
            {errorKind === "server" || errorKind === "already-booked" ? (
              <>
                {" "}
                <a className="link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
                .
              </>
            ) : null}
          </p>
        </div>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="booking-name" label={form.name} required error={errors.name?.message}>
          <Input
            id="booking-name"
            autoComplete="name"
            maxLength={100}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "booking-name-error" : undefined}
            {...register("name")}
          />
        </Field>
        <Field id="booking-company" label={form.company} required error={errors.company?.message}>
          <Input
            id="booking-company"
            autoComplete="organization"
            maxLength={150}
            aria-invalid={Boolean(errors.company)}
            aria-describedby={errors.company ? "booking-company-error" : undefined}
            {...register("company")}
          />
        </Field>
        <Field id="booking-email" label={form.email} required error={errors.email?.message}>
          <Input
            id="booking-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "booking-email-error" : undefined}
            {...register("email")}
          />
        </Field>
        <Field id="booking-phone" label={form.phone} required error={errors.phone?.message}>
          <Input
            id="booking-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={30}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "booking-phone-error" : undefined}
            {...register("phone")}
          />
        </Field>
      </div>

      <div className="mt-6">
        <Field
          id="booking-message"
          label={t.message}
          hint={t.messageHint}
          counter={t.messageCounter(messageLength)}
          error={errors.message?.message}
        >
          <Textarea
            id="booking-message"
            rows={3}
            maxLength={800}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={cn("booking-message-hint", errors.message && "booking-message-error")}
            {...register("message")}
          />
        </Field>
      </div>

      {/* Honeypot: lidé ho nevidí ani do něj netabují, boti ho vyplní. */}
      <div aria-hidden="true" className="visually-hidden">
        <label htmlFor="booking-website">{form.honeypot}</label>
        <input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="mt-auto pt-8">
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" disabled={isSubmitting} className="min-w-[13rem]">
            {isSubmitting ? (
              <>
                <LoaderIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                {t.sending}
              </>
            ) : (
              t.submit
            )}
          </Button>
          <span aria-live="polite" className="visually-hidden">
            {isSubmitting ? t.sending : ""}
          </span>
        </div>
        <p className="mt-4 max-w-[52ch] text-[0.85rem] leading-snug text-ink-muted">
          {t.privacyNotice}{" "}
          <Link href="/ochrana-osobnich-udaju" className="link">
            {form.privacyLink}
          </Link>
          .
        </p>
      </div>
    </form>
  );
}

/* ───────────────────────── Potvrzení ───────────────────────── */

function SuccessView({
  done,
  headingRef,
}: {
  done: Done;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const t = cs.contact.booking.success;
  return (
    <div className="flex min-h-[34rem] flex-col items-start justify-center gap-4">
      <span className="inline-flex size-11 items-center justify-center rounded-sm bg-accent text-sheet">
        <CheckIcon aria-hidden="true" strokeWidth={2.25} className="size-6" />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="type-h3 outline-none">
        {t.title}
      </h3>
      <p className="font-heading text-[1.3rem] leading-snug first-letter:uppercase">
        {formatDayLong(done.date)}, <span className="font-mono text-[1.1rem] tabular">{done.time}–{endTime(done.time)}</span>
      </p>
      {done.meetUrl ? (
        <a href={done.meetUrl} target="_blank" rel="noopener noreferrer" className="link text-[1rem] font-semibold">
          {t.meetLabel}
        </a>
      ) : (
        <p className="max-w-[46ch] text-ink-muted">{t.meetPending}</p>
      )}
      <p className="max-w-[46ch] text-ink-muted">{done.emailSent ? t.emailSent(done.email) : t.emailFailed}</p>
      <p className="max-w-[46ch] text-ink-muted">{t.prepare}</p>
    </div>
  );
}
