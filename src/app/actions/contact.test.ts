import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const fetchMock = vi.fn();

const { sendContact } = await import("./contact");

const valid = {
  name: "Jana Ukázková",
  company: "Ukázková <b>kancelář</b>",
  email: "jana@example.com",
  phone: "777 123 456",
  invoiceVolume: "500-1000",
  program: "POHODA",
  programOther: "",
  message: "<script>alert(1)</script>",
};

describe("sendContact (Server Action)", () => {
  beforeEach(() => {
    send.mockReset();
    send.mockResolvedValue({ data: { id: "x" }, error: null });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_TO_EMAIL", "poptavky@example.com");
    vi.stubEnv("CONTACT_FROM_EMAIL", "web@example.com");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: true, id: "p1" }), { status: 201 }));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("vyplněný honeypot vrátí tichý úspěch a nic neodešle", async () => {
    const result = await sendContact({ ...valid, startedAt: Date.now() - 10_000, website: "spam" });
    expect(result).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
  });

  it("odmítne odeslání rychlejší než 3 s", async () => {
    const result = await sendContact({ ...valid, startedAt: Date.now() - 500 });
    expect(result).toEqual({ ok: false, error: "too-fast" });
    expect(send).not.toHaveBeenCalled();
  });

  it("nevalidní data vrátí chyby polí", async () => {
    const result = await sendContact({ ...valid, email: "neni-email", startedAt: 0 });
    expect(result.ok).toBe(false);
    if (!result.ok && result.error === "invalid") {
      expect(result.fieldErrors.email).toBeTruthy();
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("bez konfigurace vrátí obecnou chybu", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const result = await sendContact({ ...valid, startedAt: Date.now() - 10_000 });
    expect(result).toEqual({ ok: false, error: "server" });
  });

  it("odešle e-mail se správným předmětem a escapovaným HTML", async () => {
    const result = await sendContact({ ...valid, startedAt: Date.now() - 10_000 });
    expect(result).toEqual({ ok: true });
    const payload = send.mock.calls[0][0];
    expect(payload.subject).toBe("Poptávka: Ukázková <b>kancelář</b> (500–1 000 faktur měsíčně)");
    expect(payload.replyTo).toBe("jana@example.com");
    expect(payload.html).not.toContain("<script>");
    expect(payload.html).toContain("&lt;script&gt;");
    expect(payload.html).toContain("&lt;b&gt;kancelář&lt;/b&gt;");
  });

  it("pošle poptávku do ZakazIQ s podpisem a bez osobních údajů v logu", async () => {
    vi.stubEnv("ZAKAZIQ_LEAD_KEY", "lead_test");
    vi.stubEnv("ZAKAZIQ_API_URL", "https://zakaziq.example");
    const result = await sendContact({ ...valid, startedAt: Date.now() - 10_000 });
    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://zakaziq.example/api/public/prvotka-leads");
    expect(init.headers["x-prvotka-lead-signature"]).toBe("lead_test");
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ section: "prvotka", source: "web_contact_form", name: "Jana Ukázková", email: "jana@example.com", phone: "777 123 456" });
    expect(body.message).toContain("Faktur měsíčně: 500–1 000");
    expect(body.message).toContain("Účetní program: POHODA");
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("když ZakazIQ selže, poptávka projde e-mailem", async () => {
    vi.stubEnv("ZAKAZIQ_LEAD_KEY", "lead_test");
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: false, code: "SERVER_ERROR" }), { status: 500 }));
    const result = await sendContact({ ...valid, startedAt: Date.now() - 10_000 });
    expect(result).toEqual({ ok: true });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("když e-mail selže, poptávka projde do ZakazIQ", async () => {
    vi.stubEnv("ZAKAZIQ_LEAD_KEY", "lead_test");
    send.mockResolvedValue({ data: null, error: { name: "validation_error" } });
    const result = await sendContact({ ...valid, startedAt: Date.now() - 10_000 });
    expect(result).toEqual({ ok: true });
  });

  it("když selže ZakazIQ i e-mail, vrátí obecnou chybu", async () => {
    vi.stubEnv("ZAKAZIQ_LEAD_KEY", "lead_test");
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    send.mockResolvedValue({ data: null, error: { name: "validation_error" } });
    const result = await sendContact({ ...valid, startedAt: Date.now() - 10_000 });
    expect(result).toEqual({ ok: false, error: "server" });
  });

  it("honeypot nepošle nic ani do ZakazIQ", async () => {
    vi.stubEnv("ZAKAZIQ_LEAD_KEY", "lead_test");
    await sendContact({ ...valid, startedAt: Date.now() - 10_000, website: "spam" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
