/**
 * Všechna proměnlivá data webu na jednom místě.
 *
 * Pravidla:
 * - Hodnota v hranatých závorkách `[TAKHLE]` je viditelný placeholder, ne fakt.
 *   Na stránce se zobrazí přes komponentu `<Placeholder>`, aby byl vidět.
 * - `null` znamená „nerozhodnuto“ a chová se jako `false`: obsah, který na
 *   hodnotě závisí, se nevykreslí (renderuje se podmíněně, ne skrytím přes CSS).
 * - Přepínače zapíná jen zadavatel (AGENTS.md, část 12).
 */

export interface CaseStudy {
  client: string;
  before: string;
  after: string;
  result: string;
  quote?: { text: string; author: string; role: string };
}

export interface SiteConfig {
  name: string;
  domain: string;
  ceo: string;
  email: string;
  phone: string;
  ico: string;
  /** Blok s cenou. Vždy s „nejsem plátce DPH“, nikdy „včetně DPH“. */
  showPrice: boolean;
  /** Jednorázová cena v Kč, na webu jako „od“ (zadavatel je neplátce DPH). */
  price: number;
  /** Měsíční správa v Kč. `null` = [VÝŠE SPRÁVY]. */
  monthlyFee: number | null;
  /** Slib „faktury neopustí vaši firmu“ jen při `true`. */
  dataStaysOnPremise: boolean | null;
  /** Text „tým zkušených programátorů“ jen při `true`. */
  hasTeam: boolean | null;
  /** Případová studie TEPO až po změření a souhlasu klienta. */
  caseStudy: CaseStudy | null;
  /** 2minutové video. Dokud je `null`, odkaz v heru se nevykresluje. */
  videoSrc: string | null;
  /** Ověřené účetní programy, do kterých funguje import. */
  accountingPrograms: readonly string[];
  /** „Co můžete čekat“ v kontaktu. Neověřené body (`null`) se nezobrazí. */
  responseTime: string | null;
  introCallLength: string | null;
  /** Veřejné profily firmy (LinkedIn, Facebook) pro `sameAs` ve strukturovaných datech. Prázdné pole = nevykreslí se. */
  profiles: readonly string[];
}

export const site: SiteConfig = {
  name: "Prvotka",
  domain: "prvotka.cz",
  ceo: "Kryštof Sobotka",
  email: "krystof@prvotka.cz",
  phone: "+420 604 837 333",
  ico: "29977231",
  showPrice: true,
  price: 35000,
  monthlyFee: 1499,
  dataStaysOnPremise: null, // [ROZHODNOUT: lokálně, nebo cloudové AI API]
  hasTeam: null, // [OVĚŘIT]
  caseStudy: null, // [TEPO – AŽ PO SOUHLASU]
  videoSrc: null, // [VIDEO ZATÍM NENATOČENO]
  accountingPrograms: ["POHODA", "Money S3", "ABRA", "HELIOS", "PREMIER system"],
  responseTime: null, // [DOBA ODPOVĚDI]
  introCallLength: "60 minut", // pokyn zadavatele 2026-12-07: rezervace 60minutového hovoru
  profiles: [], // [PROFILY – LinkedIn, Facebook doplní zadavatel]
};

/** Je hodnota zatím jen placeholder ve tvaru `[NĚCO]`? */
export function isPlaceholder(value: string | null | undefined): boolean {
  return typeof value === "string" && value.startsWith("[") && value.endsWith("]");
}

/**
 * Absolutní URL webu pro metadata, sitemap a JSON-LD.
 * Dokud doména není známá, používá se lokální adresa, aby šel build sestavit.
 */
export function siteUrl(): string {
  return isPlaceholder(site.domain) ? "http://localhost:3000" : `https://${site.domain}`;
}
