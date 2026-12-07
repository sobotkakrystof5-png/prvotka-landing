import { describe, expect, it } from "vitest";
import { addDays, bookingSchema, endTime, formatDayLong, mondayIndex, pragueToUtc, pragueToday } from "./bookingSchema";
import { buildIcs, escapeIcsText, foldIcsLine } from "./ics";

describe("časy rezervace", () => {
  it("konec hovoru je o 60 minut později", () => {
    expect(endTime("14:00")).toBe("15:00");
    expect(endTime("09:30")).toBe("10:30");
    expect(endTime("23:30")).toBe("00:30");
  });

  it("pražský čas → UTC v zimě i v létě", () => {
    expect(pragueToUtc("2026-12-09", "14:00").toISOString()).toBe("2026-12-09T13:00:00.000Z");
    expect(pragueToUtc("2026-07-01", "14:00").toISOString()).toBe("2026-07-01T12:00:00.000Z");
  });

  it("dny v týdnu od pondělí a posun přes konec měsíce", () => {
    expect(mondayIndex("2026-12-07")).toBe(0); // pondělí
    expect(mondayIndex("2026-12-13")).toBe(6); // neděle
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(formatDayLong("2026-12-09")).toBe("středa 9. prosince");
  });

  it("dnešek v Praze i po půlnoci UTC", () => {
    expect(pragueToday(new Date("2026-12-07T23:30:00Z"))).toBe("2026-12-08");
  });
});

describe("schéma rezervace", () => {
  const valid = {
    name: "Jana Nováková",
    company: "Účetnictví Nováková",
    email: "jana@example.cz",
    phone: "+420 777 123 456",
    message: "",
    date: "2026-12-09",
    time: "14:00",
    startedAt: 1,
  };

  it("projde platná rezervace", () => {
    expect(bookingSchema.safeParse(valid).success).toBe(true);
  });

  it("odmítne chybějící termín a špatný e-mail", () => {
    const result = bookingSchema.safeParse({ ...valid, time: "", email: "jana" });
    expect(result.success).toBe(false);
  });
});

describe("pozvánka .ics", () => {
  it("escapuje speciální znaky", () => {
    expect(escapeIcsText("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
  });

  it("zalamuje po 75 bajtech a nerozbije vícebajtové znaky", () => {
    const folded = foldIcsLine(`DESCRIPTION:${"ř".repeat(100)}`);
    const encoder = new TextEncoder();
    for (const line of folded.split("\r\n")) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    expect(folded.replace(/\r\n /g, "")).toBe(`DESCRIPTION:${"ř".repeat(100)}`);
  });

  it("obsahuje začátek a konec v UTC a odkaz na Meet", () => {
    const start = pragueToUtc("2026-12-09", "14:00");
    const ics = buildIcs({
      uid: "abc@prvotka.cz",
      start,
      end: new Date(start.getTime() + 3_600_000),
      summary: "Hovor",
      description: "Ukázka dema",
      url: "https://meet.google.com/abc-defg-hij",
      organizerName: "Kryštof Sobotka",
      organizerEmail: "krystof@prvotka.cz",
      now: new Date("2026-12-07T10:00:00Z"),
    });
    expect(ics).toContain("DTSTART:20261209T130000Z\r\n");
    expect(ics).toContain("DTEND:20261209T140000Z\r\n");
    expect(ics).toContain("URL:https://meet.google.com/abc-defg-hij");
    expect(ics).toContain('ORGANIZER;CN="Kryštof Sobotka":mailto:krystof@prvotka.cz');
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
});
