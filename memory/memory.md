# MEMORY – živý stav projektu

Co se skutečně stalo, jaký je stav a proč. Pravidla formátu jsou v `pravidla.md`.

## Aktuální stav

- **Projekt:** landing page produktu Prvotka pro vytěžování faktur (PDF, skeny, fotky → ISDOC/ISDOCX) pro účetní kanceláře.
- **Fáze:** 2026-10-03 přestavěná sekce Proč to řešit a pořadí sekcí, čeká na schválení zadavatelem (screenshot sekcí 02 a 03). Fáze 1–8 implementované lokálně 2026-10-02 na pokyn „kompletní implementace“ (bez průběžných zastávek po fázích). Čeká na schválení: hlavně design na `/styleguide` (Fáze 2), pak celkový dojem (Fáze 7). Fáze 9 (nasazení) blokují podklady v Otevřených otázkách. Nic není commitnuté ani nasazené.
- **Stack:** Next.js 16.4.2 (App Router, Turbopack) + React 19 + TypeScript, Tailwind CSS 4, shadcn/ui (Radix), Motion 14, React Hook Form + Zod 4, Resend, Vitest 5, npm. Hosting Vercel Hobby.
- **Co existuje:** celá landing page (10 sekcí, 9 viditelných), právní stránky s textem čekajícím na schválení, 404, `/styleguide`, OG obrázek, sitemap, robots, JSON-LD, Server Action formuláře, bezpečnostní vrstva a `.claude/security/`, CI workflow. Zadání je `PROJECT-BRIEF.md` (verze 1.1).
- **Ověřeno lokálně (`next start`, 2026-10-02):** lint, typy, 31 testů, build bez varování. Chromium i WebKit na 360/768/1024/1440 px bez vodorovného scrollu, 0 porušení CSP, 0 chyb v konzoli, i s `prefers-reduced-motion`. Lighthouse mobil: Performance 90–91, Accessibility 100, Best Practices 100, SEO 100, CLS 0. Formulář: validace a chybové stavy fungují, skutečné odeslání e-mailu ověřené až 2026-10-04 (viz changelog).

## Klíčová rozhodnutí

Znovu se otevírají jen na výslovný pokyn zadavatele.

- **2026-12-07** – Sekce Kontakt má dvě rovnocenné záložky: „Rezervovat hovor“ (výchozí) a „Napsat zprávu“ (původní formulář). Rezervace je 60minutový hovor s Kryštofem přes Google Meet, volné termíny jsou „Volno pro klienty“ v kalendáři ZakazIQ, rezervace se zapíše do ZakazIQ. Na hovoru Kryštof ukáže demo program, potom klient dostane přístup a vyzkouší si ho sám, zdarma. Zůstává jednostránkový web, žádná stránka /kontakt.
- **2026-12-07** – Cílovka jsou účetní kanceláře, které ručně přepisují 500 a více faktur měsíčně. Nahrazuje „1 000+“. Kalkulačka startuje na 500 fakturách, pásma ve formuláři jsou do 500 / 500–1 000 / 1 000–3 000 / 3 000+.
- **2026-12-07** – Cena je na webu: „od 35 000 Kč jednorázově (nejsem plátce DPH)“ a správa 1 499 Kč měsíčně (`showPrice: true`, `monthlyFee: 1499`). Nahrazuje rozhodnutí 2026-10-03 „kalkulačka bez ceny“.
- **2026-12-07** – Kalkulačka je kalkulačka návratnosti: hrubá mzda × 1,338 (odvody) ÷ 140 produktivních h ÷ 60 = cena minuty × ušetřené minuty = Kč na faktuře. Výchozí 500 faktur (od 2026-12-07 odpoledne, dřív 1 000), 42 500 Kč hrubého, 2 ušetřené minuty (opatrný odhad). Čísla dodal zadavatel. Nahrazuje model „ruční přepis − kontrola“.
- **2026-12-07** – Na webu se nikde nezmiňuje Alteno, ani v příběhu zakladatele. Příběh začíná „Při hledání zakázek jsem volal hodně účetním kancelářím…“.
- **2026-12-07** – Na webu nejsou značky za produktem (Alteno, Vizeon, ZakazIQ): žádný pás log ani sloupec značek v patičce. Nahrazuje brief 6.10 a 6.11. Jedinou výjimkou je kredit „Vyrobil VIZEON“ s odkazem na vizeon.cz ve spodním řádku patičky (pokyn zadavatele 2026-12-07).
- **2026-10-05** – Hlavní adresa webu je `https://prvotka.cz` bez www (canonical, sitemapa, JSON-LD), `www` přesměrovává na ni.
- **2026-10-03** – Doména webu je `prvotka.cz`, protože cílem jsou primárně české účetní kanceláře (shodně s alteno.cz, vizeon.cz, zakaziq.cz). Zatím neregistrovaná.

- **2026-10-03** – Logo: varianta „P + faktura s fajfkou“ od zadavatele, bez konstrukčních linek a bez sloganu „Z dokladů do vašeho systému“. Slogan se na web nedává.
- **2026-10-03** – Název produktu: Prvotka (`site.name` v `src/config/site.ts`). Nahrazuje placeholder `[NÁZEV]`.
- **2026-10-03** – Nové pořadí sekcí na pokyn zadavatele: Úvod → Proč to řešit → Kalkulačka → Jak to funguje → Co vám to přinese → Na míru → (Případová studie) → Kdo za tím stojí → FAQ → Kontakt. Navbar: Úspora, Jak to funguje, Na míru, O nás, Časté dotazy, Kontakt. Nahrazuje pořadí z 2026-10-02.
- **2026-10-03** – „17 h“ a „3–7 minut“ nejsou na stránce jako tvrzení (nejsou změřené). Hodiny a koruny ukazuje jen kalkulačka z čísel, která si návštěvník zadá. Sekce Proč to řešit je bez čísel.
- **2026-10-03** – Příběh: při rozjezdu Alteno jsme obvolali hodně účetních a skoro všude řešili to samé, proto vznikl startup. Hodnota: prodáváme výsledek (úsporu času a peněz), ne software. Každá aplikace individuálně pro jednu firmu, přístup jen pro ni.
- ~~**2026-10-03** – Kalkulačka zůstává bez ceny.~~ Nahrazeno 2026-12-07.
- **2026-10-03** – Úvod (hero) zůstává beze změny. Okno aplikace ve stylu Docker Desktop je ve druhé sekci, ne v heru.
- **2026-10-02** – Cena 35 000 Kč jednorázově, OSVČ, neplátce DPH. Varianta 29 990 Kč zamítnuta.
- **2026-10-02** – Pozice startupu, CEO Kryštof Sobotka, video 2 minuty.
- **2026-10-02** – Stack Next.js + React + Tailwind + shadcn/ui.
- **2026-10-02** – Struktura: jednostránková landing page s kotvami + právní stránky + 404. Závazné, ne návrh k tichému přehodnocení.
- **2026-10-02** – Paměť projektu vede `project-memory-system` ve složce `memory/`. Průběžný stav se nepíše do `CLAUDE.md`, ale sem. Důvod: `CLAUDE.md` má zůstat stabilní smlouvou o chování.
- **2026-10-02** – Projektové skills žijí v `.claude/skills/` tohoto repozitáře, ne globálně.
- **2026-10-02** – Workflow animace PDF → systém → ISDOCX → účetní program (n8n princip) je v sekci „Jak to funguje“ nad demem. Běží jednou při vstupu do viewportu a zastaví se, žádná nekonečná smyčka. Třetí uzel se jmenuje „ISDOCX“, jinde na stránce zůstává „ISDOC“. Tři textové kroky pod demem se zrušily.
- **2026-10-02** – Next.js 16 místo 15, nonce CSP v `proxy.ts`, dynamický render stránek.
- **2026-10-02** – Hosting Vercel Hobby. Podmínky Hobby nepovolují komerční použití, zadavatel riziko vědomě přijal a Pro nechce. Žádná funkce nesmí záviset na placeném tarifu.
- **2026-10-02** – Vlastní git repozitář ve složce projektu + soukromé GitHub repo (založení a push až se souhlasem).
- **2026-10-02** – Konfigurace v `src/config/site.ts`, přepínače `null` = nerozhodnuto (platí brief, ne návrh `lib/site.ts` v `AGENTS.md`). Stav projektu jen v `memory/memory.md`.
- **2026-10-02** – SEO kontrola skilly `seo-quality-principles` + `seo-technical` + `seo-schema` místo neexistujícího `seo-ai-risk-guard`.
- **2026-10-02** – `style-src 'self' 'unsafe-inline'` kvůli `style=""` atributům z Motion a `next/image`. `script-src` zůstává striktní.

## Otevřené otázky

Čekají na zadavatele. Po zodpovězení se smažou.

- [ ] Rezervace hovoru před spuštěním: (1) nasadit endpointy v ZakazIQ (`/api/public/booking/prvotka` a `/slots`), (2) vygenerovat klíč, ve Vercelu ZakazIQ `PRVOTKA_API_KEY`, ve Vercelu Prvotky `ZAKAZIQ_BOOKING_KEY` (stejná hodnota), (3) v kalendáři ZakazIQ zadat „Volno pro klienty“, ze kterého se nabízejí celé hodiny, (4) v adminu ZakazIQ musí být připojený Google účet, jinak rezervace projdou bez Meetu a přijde jen oznámení, (5) ověřit naostro jednou testovací rezervací a smazat ji. Endpointy jsou v repu ZakazIQ hotové a otestované, necommitnuté (rozhodnutí R-183, DECISIONS #082, Meet přes `convertToMeeting`, limit GET 60/min a POST 5/10 min na IP návštěvníka).
- [ ] Ochrana osobních údajů: nově jmenuje Neon (databáze systému pro zakázky) a Google (Kalendář, Meet) jako zpracovatele. Ověřit DPA a region Neonu, schválit text.
- [ ] Navbar má pořád „Kontaktní formulář“, ale výchozí záložka v Kontaktu je rezervace. Přejmenovat na „Rezervovat hovor“? (souvisí s otázkou o popiscích výzvy níž)
- [ ] Doména: ve Vercelu přepnout primární doménu z `www.prvotka.cz` na `prvotka.cz` (www → 308 na apex). Dokud se to nestane, canonical a sitemapa ukazují na URL, která přesměrovává. DNS u WEDOSu (2026-10-22 zkontrolováno, stále platí): na apexu chybí SPF pro Google Workspace (`v=spf1 include:_spf.google.com ~all`), DMARC je `p=none`, cíl `p=quarantine`. Navíc zapnout DKIM v Google Admin (Gmail → Ověřování e-mailů, selektor `google`) a do `sameAs` doplnit LinkedIn/Facebook do `site.profiles`. Volitelně `prvotka.com` jako přesměrování.
- [ ] Příběh v sekci Proč to řešit: počet obvolaných kanceláří nebo skutečné citace účetních (se souhlasem)? Do té doby bez čísel a citací.
- [ ] Vytěžování lokálně, nebo přes cloudové AI API (rozhoduje `site.dataStaysOnPremise`).
- [ ] Změřený čas na fakturu s aplikací (TEPO).
- [ ] Výše měsíční správy a zda zobrazit cenu.
- [ ] Tým, nebo zakladatel sám (`site.hasTeam`).
- [ ] Podporované účetní programy kromě POHODY.
- [ ] Kontaktní údaje: telefon a e-mail na webu (`krystof@prvotka.cz`) doplněné 2026-10-03/04. Schránka musí existovat a `CONTACT_TO_EMAIL` ve Vercelu se nastavuje zvlášť.
- [ ] Ochrana osobních údajů: text je na webu (2026-10-04, doplněný 2026-10-05), čeká na finální schválení. Potvrdit: lhůty 6 měsíců / 3 roky (převzaté z Vizeonu), předání do USA přes standardní smluvní doložky a DPA u Vercelu a Resendu (ověřit, že DPA jsou uzavřené), „Web a aplikaci Prvotka provozuji pod svým jménem“. Po schválení zrušit `noindex` a přidat do sitemapy.
- [ ] Obchodní podmínky: text je na webu (2026-10-04, doplněný 2026-10-05), placeholdery v textu vyřešené, čeká na finální schválení. Potvrdit hodnoty převzaté z Vizeonu: splatnost 14 dní, platnost nabídky 14 dní, záruka 14 dní, reklamace do 30 pracovních dní, zdrojový kód zůstává poskytovateli. Potvrdit: jen pro podnikatele; předání = import souboru z reálných faktur projde; strop náhrady škody ve výši ceny zakázky; výpověď správy 3 měsíce platí i pro poskytovatele (odpovídá § 1999 OZ). Připravit zpracovatelskou smlouvu podle čl. 28 GDPR (zatím neexistuje) a šablonu nabídky, která na podmínky odkazuje (§ 1751 OZ) a výslovně uvádí strop náhrady škody a nevratnost zálohy (§ 1753 OZ, překvapivá ujednání). FAQ „Můžeme skončit?“ má odpověď, ale je `published: false`, zveřejnit se souhlasem zadavatele. Doporučení: text nechat zkontrolovat právníkem. Po schválení zrušit `noindex` a přidat do sitemapy.
- [ ] Rate limit formuláře: ve Fázi 6 ověřit Vercel Firewall na Hobby, případně Upstash (nová závislost).
- [ ] **Schválit design Fáze 2 na `/styleguide`:** písmo nadpisů Newsreader (místo Fraunces/Instrument Serif z briefu, viz changelog), nové tokeny `warn-ink` #8F4E14, `field-border` #857C6C, `sheet` #FCFAF5, `warn-soft` #F5E6D6, logo (vektor překreslený z návrhu zadavatele, nápis v Newsreaderu, barva `ink`), motiv okraje účetní knihy s čísly sekcí.
- [ ] Lighthouse ověřit na náhledovém nasazení Vercel (lokálně Performance 90–91 při gzip a simulovaném 4G, těsně nad hranicí).
- [ ] `memory/pravidla.md` (část 9) pořád odkazuje na `project-brief-prompt.md`. Soubor se mění jen na pokyn zadavatele: upravit na `PROJECT-BRIEF.md`?
- [ ] Popisky výzvy: navbar „Kontaktní formulář“ (podle briefu), jinde „Domluvit hovor“. Design skill doporučuje jeden popisek pro jeden záměr. Nechat, nebo sjednotit?
- [ ] Krok „Přijít“ v sekci Na míru slibuje „Přijdeme za vámi“: osobní návštěva vždy, nebo i online? Případně upravit text v `cs.custom.steps`.
- [ ] Fotka CEO.
- [ ] Video (natočení, hosting).
- [ ] Souhlas TEPO s případovou studií.
- [ ] Klíčová slova z Collabimu nebo jiného nástroje.
- [ ] Statický, nebo pevný navbar.
- [ ] Commit, soukromé GitHub repo a push: kód je zatím jen lokálně v novém repozitáři bez commitu.

## Záměrně neudělané

Aby to další session „neopravovala“ jako chybu.

- **Rezervaci nejde zrušit ani přesunout odkazem z e-mailu.** Klient odpoví na potvrzovací e-mail, Kryštof to upraví v ZakazIQ. Doplnit až podle provozu.
- **Pozvánka do kalendáře je příloha `.ics` (`METHOD:PUBLISH`) v e-mailu přes Resend**, ne pozvánka Google Kalendáře na e-mail klienta. Google událost s Meetem zakládá ZakazIQ bez hostů.
- **Místo podnikání na webu není.** Zadavatel nechce adresu zveřejňovat (2026-10-04). Riziko: § 435 OZ pravděpodobně vyžaduje u podnikatele uvádět identifikační údaje včetně místa podnikání, ověřit u právníka nebo účetní. Neobnovovat placeholder, jen případně navrhnout řešení.
- **Případová studie se nezobrazuje.** Dokud neexistují změřená data a souhlas klienta.
- **FAQ otázky s `published: false`.** Čekají na odpovědi zadavatele.
- **Slib o ochraně dat chybí.** Dokud není rozhodnut způsob vytěžování.
- **HSTS bez `preload`.** Doplní se po měsíci bezchybného provozu (`.claude/security/DECISIONS.md` #006).
- **Z repozitáře taste-skill je jen `design-taste-frontend`.** Zbylých 12 variant (gpt-taste, soft, minimalist, brutalist, redesign, imagegen …) se neinstalovalo, protože by se překrývaly. Rozpory skillu se zadáním se neopravují v `SKILL.md`, jsou vypsané v `AGENTS.md`, část 10.
- **Sekce Proč to řešit nemá žádné číslo** (2026-10-03). Žádné „17 h“, „3–7 min“ ani velké číslo vedle seznamu. Nevracet.
- **Ukázky v Proč to řešit nepoužívají razítko** (`Stamp`). Razítka má stránka max 3, překlep a „součet nesedí“ jsou ve `warn` barvách.
- **Čísla a obrysy souborů v pozadí jsou na mobilu vypnuté** (jako dřív, brief to dovoluje). Na úzkém displeji by se pletly do textu.
- **Kalkulačka nemá srovnání s poplatkem za doklad** (2026-12-07). Rozptylovalo od hlavní otázky „kdy se mi to vrátí“. Při `showPrice: false` se výkaz, cena, návratnost i graf nevykreslí, zůstane jen „kolik vás to stojí dnes“.
- **Čáry grafu kalkulačky jsou rovné, ne „načrtnuté“** (2026-10-03). Výpočet je přesný a vlnka působila jako šum v datech. Nevracet bez pokynu.
- **Odkaz na video v heru se nevykresluje, dokud `videoSrc` je `null`.** Nesliboval by obsah, který neexistuje.
- **Rate limit formuláře na IP není v kódu.** Limit v paměti na Vercelu nefunguje (DECISIONS.md #005). Řeší se ve Fázi 6 na náhledovém nasazení. Do té doby honeypot + minimální doba 3 s.
- **Formulář není v initial HTML.** Načítá se po hydrataci (`ContactFormLoader`), aby nezdržoval obsah nad ohybem. V HTML je zástupný blok a `<noscript>` s e-mailem. Texty sekce Kontakt jsou v HTML normálně.
- **Komponenta Tooltip ze shadcn/ui se nepoužívá (smazaná).** Popis kroků workflow je v panelu pod workflow s `aria-live`, funguje i na dotyk a klávesnici.
- **`<Mark>` a čísla v okraji bez Motion.** IntersectionObserver + CSS a CSS scroll-driven animace. Hero díky tomu nepotřebuje knihovnu animací (výkon). Prohlížeč bez `animation-timeline` ukáže čísla staticky.
- **Písma jsou lokální podmnožiny (`next/font/local`), ne `next/font/google`.** S osou `opsz` stahoval Google celý rozsah vah (311 kB fontů, Performance 80). Nový znak mimo podmnožinu vyžaduje nové stažení (`src/assets/fonts/FONTS.md`).
- **Odpovědi FAQ jsou v HTML i zavřené** (`forceMount`, skryté přes `data-state=closed`). Kvůli SEO.
- **Čísla sekcí „(02)“ jsou v levém okraji jako čísla řádků účetní knihy, ne jako štítek nad nadpisem.** Na mobilu nad nadpisem.
- **`/styleguide` zůstává do Fáze 9.** Má `noindex` a zákaz v robots.txt. Před nasazením odstranit.
- **Právní stránky mají `noindex` a nejsou v sitemapě,** dokud obsahují neschválený text (obě stránky od 2026-10-04).
- **Ochrana osobních údajů nemá cookie lištu ani zmínku o souhlasu s cookies.** Web žádné cookies ani analytiku nepoužívá (ověřeno 2026-10-04). Při přidání analytiky upravit oddíl 9 a doplnit lištu.
- **IČO v ukázkách záměrně nemají platný kontrolní součet a účty mají kód banky 0000.** Nemůžou kolidovat se skutečnou firmou.

## Changelog

### 2026-12-07 – Rezervace 60minutového hovoru napojená na kalendář ZakazIQ
- **Co:** Sekce Kontakt má záložky „Rezervovat hovor“ a „Napsat zprávu“ (`ContactPanel.tsx`, Radix Tabs, obě záložky zůstávají připojené, takže přepnutí nesmaže rozepsané údaje). Rezervace (`BookingWidget.tsx`) má tři kroky: mřížka dnů po týdnech (Po–Ne, jen dny s volným časem jsou tlačítka, mezi nimi se chodí šipkami) s výběrem času → údaje (jméno, firma, e-mail, telefon, zpráva) → potvrzení s odkazem na Google Meet. Server Action `app/actions/booking.ts` bere termíny a zakládá rezervaci přes `lib/zakaziq.ts` (jen server, klíč `ZAKAZIQ_BOOKING_KEY`, termíny drží 30 s v paměti) a klientovi pošle potvrzení přes Resend s pozvánkou `.ics` (`lib/ics.ts`). Při obsazeném termínu se návštěvník vrátí k výběru a vyplněné údaje mu zůstanou. Nový úvodní odstavec pod nadpisem Kontaktu o demu, v „Co můžete čekat“ hovor 60 minut přes Google Meet a přístup do dema. `site.introCallLength = "60 minut"`. Výzvy v navbaru a mobilním menu přesouvají fokus na záložku rezervace (`CONTACT_FOCUS_ID`, `data-focus-id`). Zásady ochrany údajů doplněné o rezervace, Neon a Google, datum úpravy 7. 12. 2026.
- **Proč:** Pokyn zadavatele: rezervační systém na 60minutový hovor jako na vizeon.cz, termíny podle kalendáře v ZakazIQ, ukázka dema zdarma.
- **Dopad:** Na straně ZakazIQ vznikají dva nové endpointy (samostatné repo, viz Otevřené otázky). CSP beze změny (volání jde ze serveru). Bezpečnost: `.claude/security/STATE.md`, `DECISIONS.md` #007. Nové proměnné v `.env.example` a `AGENTS.md`. Ověřeno lokálně proti napodobenině API ZakazIQ: typy, lint, 47 testů (9 nových v `lib/booking.test.ts`), Chrome 1440 px celý průchod včetně „termín obsazený“, Chromium 360/768/1024 px bez vodorovného scrollu, 0 chyb v konzoli. Skutečné ZakazIQ, Google Meet ani odeslání potvrzení přes Resend zatím neověřené. Necommitnuto, nenasazeno.
- **Soubory:** `src/components/sections/{ContactPanel,BookingWidget,Contact,ContactFormLoader,ContactForm}.tsx`, `src/app/actions/booking.ts`, `src/lib/{zakaziq,bookingSchema,ics,navigate}.ts`, `src/lib/booking.test.ts`, `src/components/layout/{ContactLink,MobileNav}.tsx`, `src/content/cs.ts`, `src/config/site.ts`, `.env.example`, `AGENTS.md`, `.claude/security/STATE.md`, `.claude/security/DECISIONS.md`, `memory/memory.md`

### 2026-12-07 – Poptávky z formuláře do ZakazIQ
- **Co:** Kontaktní formulář posílá poptávku souběžně do ZakazIQ (`POST /api/public/prvotka-leads`, nová funkce `sendLead` v `src/lib/zakaziq.ts`) a e-mailem přes Resend. V ZakazIQ vznikne nepotvrzená zakázka v inboxu Poptávky (typ „Poptávka z webu“, v popisu firma, faktur měsíčně, program, zpráva). Nová env `ZAKAZIQ_LEAD_KEY`. Rezervace hovoru už do kalendáře ZakazIQ chodily, beze změny. 5 nových testů.
- **Proč:** Pokyn zadavatele: každá poptávka do ZakazIQ ke schválení, konzultace rovnou do kalendáře.
- **Dopad:** Návštěvník dostane chybu, jen když selže ZakazIQ i e-mail. Bez klíče jde poptávka jen e-mailem (chyba v logu). Bez opakování, ať nevznikají duplicity. CSP beze změny. Ověřeno: typy, lint, 47 testů. Živý test proti ZakazIQ neproveden (chybí klíč). Commit `1bef357` na `main` (spolu s rezervacemi, cílovkou 500+ a dalšími změnami z 2026-12-07), build prošel, `npm audit` jen moderate (next 16.4.2, fast-uri, zod). Složky `.agents/` a `prvotka.cz-audit/` necommitnuté, repo je veřejné.
- **Soubory:** `src/lib/zakaziq.ts`, `src/app/actions/contact.ts`, `src/app/actions/contact.test.ts`, `.env.example`, `AGENTS.md`, `.claude/security/STATE.md`, `memory/memory.md`

### 2026-12-07 – Cílovka 500+ faktur měsíčně
- **Co:** Výchozí hodnota kalkulačky 1 000 → 500 faktur, značky posuvníku 500 / 1 000 / 3 000. Pásma objemu ve formuláři (schéma i popisky) `do-500`, `500-1000`, `1000-3000`, `3000+` místo `do-200` … `1500+`. Text karty „Žádný poplatek za doklad“: „pět set faktur, nebo pět tisíc“ místo „sto, nebo tři tisíce“. `PROJECT-BRIEF.md` 50: cílová skupina 500+. Testy upravené, přidaný test výchozích 500 faktur.
- **Proč:** Pokyn zadavatele: prodáváme kancelářím, které přepisují 500 a více faktur měsíčně.
- **Dopad:** Výchozí výsledek kalkulačky je skromnější: 6 770 Kč měsíčně, po správě 5 271 Kč, návratnost 6,6 měsíce (při 1 000 fakturách 2,9 měsíce). Poptávky odeslané po nasazení mají nová pásma, starší e-maily mají stará. CSP beze změny. Ověřeno: typy, lint, 33 testů. Prohlížeč, build ani nasazení neověřeny, necommitnuto.

### 2026-12-07 – Kalkulačka návratnosti s cenou od 35 000 Kč a správou 1 499 Kč
- **Co:** Kalkulačka přestavěná. Vstupy: počet faktur (300–10 000, nelineární posuvník + rychlá volba 500 / 1 000 / 3 000 / 10 000), hrubá mzda účetní, ušetřené minuty na faktuře. Pod vstupy „Jak počítám“ jako páska kalkulačky (×1,338 → ÷140 → ÷60 → ×2 min = 13,54 Kč na faktuře). Vpravo: kolik přepisování stojí ročně + hodiny, pracovní dny a podíl úvazku; měsíční výkaz ušetřená práce − správa = zůstane; cena „od 35 000 Kč“, návratnost (pod měsíc ve dnech), výsledek za 3 roky; graf čistého výsledku za 36 měsíců (pod nulou „splácíte cenu“, nad nulou „čistý zisk“, bod „vráceno“, ovládání myší, dotykem, klávesnicí). Když úspora nepokryje správu, kalkulačka to řekne. Nový `BalanceChart.tsx`, `SavingsChart.tsx` smazán, `savings.ts` a testy přepsané. Cena „od“ i ve FAQ, v řádku Cena v Co vám to přinese, v JSON-LD (`minPrice`, bez DPH) a v `/llms.txt`.
- **Proč:** Pokyn zadavatele: cena od 35 000 Kč, správa 1 499 Kč, kalkulačka s jeho výpočtem ceny minuty účetní, aby majitel kanceláře viděl závažnost problému a návratnost; modernější a s vyšším vkusem.
- **Dopad:** Mzda 42 500 Kč, odvody 33,8 %, 140 produktivních hodin a 2 minuty jsou předpoklady zadavatele, uvedené v poznámkách pod čarou jako modelový výpočet. Návratnost počítá se základní cenou, při vyšší ceně je delší. Obchodní podmínky beze změny (cena a správa „podle nabídky“). CSP beze změny. Ověřeno: typy, lint, 32 testů, build, `next start` v Chromiu 360/768/1024/1280/1440 px i s omezenými animacemi, bez vodorovného scrollu a chyb v konzoli, ovládání grafu klávesnicí. WebKit neověřen.

### 2026-12-07 – Commit, push a nasazení změn z 2026-12-07
- **Co:** Všechny změny z 2026-12-07 (bez značek za produktem a zmínek o Alteno, ilustrovaný avatar CEO, sekce Co vám to přinese a Na míru, kredit VIZEON, LedgerIcon, bez placeholderu videa) commitnuté, rebasnuté na upgrade Next.js 16.4.2 (`35685bd`, `d890bd5`) a pushnuté na `main`. Push spouští produkční nasazení na Vercelu. Před pushem prošly lint, typy, 41 testů a build, diff bez nových skriptů, změn CSP a `dangerouslySetInnerHTML`.
- **Proč:** Pokyn zadavatele „push teď vše na GitHub a na Vercel“.
- **Dopad:** Repozitář je veřejný, proto `.agents/` a `prvotka.cz-audit/` zůstávají mimo git. Problém s apexem `prvotka.cz` (308 na `www`) trvá, řeší zadavatel ve Vercelu.
- **Soubory:** všechny sledované změny pracovního stromu, `memory/memory.md`

### 2026-12-07 – SEO audit produkce (`/seo-audit`)
- **Co:** Audit `https://www.prvotka.cz` (commit `e7611c3`, bez lokálních změn). Výstup v `prvotka.cz-audit/` (FULL-AUDIT-REPORT.md, ACTION-PLAN.md, audit-data.json, findings/, screenshots/). Skóre 72/100.
- **Proč:** Pokyn zadavatele.
- **Dopad:** Kód beze změny. Hlavní nález stále stejný: apex `prvotka.cz` přesměrovává 308 na `www`, canonical/sitemapa/JSON-LD/llms.txt míří na apex (viz Otevřené otázky, Doména). Dále `/styleguide` na produkci, LCP v laboratoři 2,6–3,3 s (Playwright, PSI kvóta vyčerpaná, neověřeno Lighthouse), chybí `logo`/`sameAs`/`WebSite` v JSON-LD. Složka `prvotka.cz-audit/` je mimo git (necommitnutá).

### 2026-12-07 – Kontrola anti-ai-slop-web
- **Co:** Ruční kontrola `src/` podle 11 vzorů skillu `anti-ai-slop-web` (skener `slop_scan.py` ani `references/` v instalaci skillu nejsou). Čisté: gradient v nadpisech, emoji, gradientová pozadí (jen linkování účetní knihy a maska), zakázané fonty (Newsreader, Manrope, JetBrains Mono), výchozí barvy Tailwindu, dlouhé pomlčky v textech, bento, vymyšlené reference, italic a prostrkané verzálky. Hover je jen na klikatelném, vždy jedna změna. Opraveno: uzel „účetní program“ ve workflow měl jako jediný dekorativní ikonu z Lucide (`BookOpenIcon`), nahrazen vlastní `LedgerIcon` (rozevřená účetní kniha s linkováním a sloupcem částek). K barvám briefu přidán komentář `slop-exception: 06` (krémový podklad a téměř černý text předepisuje brief).
- **Proč:** Na pokyn zadavatele (spuštěný skill).
- **Dopad:** Lucide zůstává jen u ovládacích prvků (přehrát, šipky, zavřít, menu, fajfky stavu), to vzor 07 nepostihuje. Typy a lint prošly, v prohlížeči neověřeno. Nenasazeno.
- **Soubory:** `src/components/motifs/DocIcons.tsx`, `src/components/demo/Workflow.tsx`, `src/app/globals.css`, `memory/memory.md`

### 2026-12-07 – Kredit „Vyrobil VIZEON“ v patičce
- **Co:** Ve spodním řádku patičky (vedle jména, IČO, DPH a roku) je vpravo „Vyrobil VIZEON“, odkaz na `https://vizeon.cz` v novém panelu (`rel="noopener"`). Texty v `cs.footer.madeByPrefix`, `madeByName`, `madeByUrl`.
- **Proč:** Pokyn zadavatele. Upravuje klíčové rozhodnutí o značkách z téhož dne.
- **Dopad:** CSP se nemění (jde o odkaz, ne načítaný zdroj). Na mobilu se kredit zalomí do dalšího řádku. Typy a lint prošly. Nenasazeno.
- **Soubory:** `src/components/layout/SiteFooter.tsx`, `src/content/cs.ts`, `memory/memory.md`

Nejnovější nahoře.

### 2026-12-07 – Na míru: postup Přijít → Pochopit → Postavit → Spustit
- **Co:** Nový nadpis sekce „Aplikace postavená přesně podle *vašich potřeb*“ a perex „…postaráme se o všechno, od prvního rozhovoru po spuštění“. Pás postupu přestavěný: štítek „Jak spolu postupujeme“, nadpis „Vy nic řešit nemusíte. O všechno se postaráme my.“, čtyři kroky Přijít / Pochopit / Postavit / Spustit jako velká slovesa v akcentní barvě (čísla 01–04 malým mono písmem se šipkou), u každého štítek „děláme my“ srovnaný na jednu linku. Pod kroky pruh „Od vás: Jeden rozhovor a pár skutečných faktur na zkoušku.“ / „Od nás: Všechno ostatní.“ (zvýrazněný `accent-soft`). Animace odhalení kroků zůstala.
- **Proč:** Na pokyn zadavatele: víc zdůraznit, že aplikaci stavíme na míru a klient nic nemusí dělat.
- **Dopad:** Žádná nová fakta, kroky přeskládané z dřívějších (rozbor, nastavení, zkouška na skutečných fakturách, zaškolení). „Od vás“ poctivě říká, co klient dodá, aby „nic řešit nemusíte“ nebyl nepravdivý slib. „Přijdeme za vámi“ je nový slib osobní návštěvy (slovo zadavatele), viz Otevřené otázky. Nové klíče `cs.custom.stepsLabel`, `stepOwner`, `split`. Typy, lint, 41 testů prošly, Chromium 360/768/1024/1440 px bez vodorovného scrollu, bez chyb v konzoli (jen varování dev serveru o LCP `/ceo.jpg`, nesouvisí). `PROJECT-BRIEF.md` neupraven. Nenasazeno.
- **Soubory:** `src/components/sections/ProcessSteps.tsx`, `src/components/sections/Custom.tsx`, `src/content/cs.ts`, `memory/memory.md`

### 2026-12-07 – Ilustrovaný avatar CEO místo fotky
- **Co:** `public/ceo.jpg` je nově ilustrovaný portrét zadavatele (z `~/Desktop/portret-vizeon-jemne-pixely.png`, převedeno do JPEG kvalita 85, 1122×1402, poměr 4:5, bez osobních metadat). Název souboru zůstal, takže `About.tsx`, `Contact.tsx` a cache hlavička v `next.config.ts` se neměnily. Alt texty: „Ilustrovaný portrét: Kryštof Sobotka, CEO“ (O mně) a „Ilustrovaný portrét: Kryštof Sobotka“ (Kontakt).
- **Proč:** Na pokyn zadavatele (místo fotky jeho nový avatar).
- **Dopad:** Alt říká, že jde o ilustraci, ne o fotku. Avatar má tmavé hnědé pozadí, na krémovém podkladu je výraznější než původní fotka. Po nasazení může prohlížeč až den držet starou verzi (`max-age=86400`). Nenasazeno.
- **Soubory:** `public/ceo.jpg`, `src/content/cs.ts`, `src/components/sections/About.tsx` (komentáře), `AGENTS.md`, `memory/memory.md`

### 2026-12-07 – Jeden podklad pro celý web, sjednocené karty, nový text O mně
- **Co:** Sekce už nestřídají `paper` a `paper-deep`. Celý web včetně patičky je na `paper` a každou sekci (kromě úvodu) odděluje stejná dvojitá linka účetní knihy přímo v `Section` (prop `tone` zrušen, linky v jednotlivých sekcích smazány). Karty mají jeden styl `bg-sheet` + `border-rule` + `shadow-paper` + `rounded-sm`: formulář v Kontaktu (dřív `paper-deep`), okno aplikace (dřív `rounded-[6px]` a tmavší okraj), fotka CEO, přehrávač videa. Příběh v O mně začíná „Jsem mladý podnikatel a baví mě řešit problémy…“, pak to, co viděl v českém účetnictví, a „Rozhodl jsem se to vyřešit.“ Věta o Vizeonu a Alteno vypadla.
- **Proč:** Na pokyn zadavatele (sjednotit komponenty a pozadí, nový text O nás).
- **Dopad:** `paper-deep` zůstává jen uvnitř komponent (lišta okna aplikace, stavové štítky, hover). Na papírovém podkladu se karty odlišují listem `sheet` a stínem. Typy a lint prošly, ověřeno screenshotem v Chromiu 1440 px. Nenasazeno.
- **Soubory:** `src/components/layout/Section.tsx`, `src/components/layout/SiteFooter.tsx`, `src/components/sections/{Problem,Benefits,About,HowItWorks,Custom,Contact,AppWindow,VideoPlayer}.tsx`, `src/content/cs.ts`, `src/app/styleguide/page.tsx`, `memory/memory.md`

### 2026-12-07 – Odstraněn placeholder „Video připravujeme“
- **Co:** V sekci Kdo za tím stojí se rámeček s textem „Video připravujeme“ už nevykresluje, blok videa se zobrazí jen při vyplněném `site.videoSrc`. Z `cs.about.video` odstraněn klíč `placeholder`.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Odchylka od briefu/CLAUDE.md („média jako placeholdery s pevným `aspect-ratio`“) jen u videa. Po doplnění `videoSrc` se přehrávač vykreslí sám. Typy prošly. Nenasazeno.
- **Soubory:** `src/components/sections/About.tsx`, `src/content/cs.ts`, `memory/memory.md`

### 2026-12-07 – Odstraněny zmínky o Alteno z webu
- **Co:** V příběhu v sekci Kdo za tím stojí (`cs.about.story`) nahrazeno „Když jsme rozjížděli Alteno, volal jsem…“ za „Při hledání zakázek jsem volal…“. Z komentářů v `InvoiceDemo.tsx` a `CustomShowcase.tsx` odstraněn odkaz na Alteno. Brief 6.2 a 6.8 a AGENTS.md srovnány.
- **Proč:** Na pokyn zadavatele: Alteno nikde na webu.
- **Dopad:** Na webu ani v `/llms.txt` už Alteno není. Vizeon ani ZakazIQ v textech webu nejsou. Zmínky v briefu (inspirace designem a tónem podle alteno.cz) a v CLAUDE.md zůstaly, na web se nedostávají. Typy prošly. Nenasazeno.
- **Soubory:** `src/content/cs.ts`, `src/components/demo/InvoiceDemo.tsx`, `src/components/sections/CustomShowcase.tsx`, `PROJECT-BRIEF.md`, `AGENTS.md`, `memory/memory.md`

### 2026-12-07 – Sekce Co vám to přinese: konkrétní situace místo kategorií
- **Co:** Tabulka „Čas / Faktur za den / Peníze / Chyby / Přehled / Bezpečnost“ s fajfkami a slogany nahrazena pěti situacemi z měsíce: faktura v PDF, fotka z mobilu, dvě sazby DPH, stejná faktura dvakrát, klient chce fakturu z března. Každý řádek: situace + ukázkový název souboru (mono), co se děje dnes, a na listu Prvotky stavový štítek jako v aplikaci (zelený, nebo oranžový „ke kontrole“, „duplicita, mimo export“) + jedna věta. Nadpis „Pět faktur z obyčejného měsíce“, perex bez slibů. Poznámka pod čarou označuje soubory a dodavatele jako ukázkové.
- **Proč:** Zadavatel: sekce působila „strašně fake“. Příčina: šablonový vzor před/po s fajfkami, abstraktní kategorie a slogany bez čeho by se dalo ověřit, vlevo slaměný panák („Tolik, kolik stihnete přepsat“).
- **Dopad:** Žádné nové tvrzení o produktu, jen to, co stránka říká jinde (vytěžení PDF/sken/fotka, přepočet součtů a DPH, označení, duplicity mimo export, hledání). Řádky „Peníze“ a „Bezpečnost / přístup“ vypadly, duplikovaly sekci Na míru (poplatek za doklad, přístup, slib o datech zůstává tam). Řádek s cenou při `showPrice` zachovaný. Fajfka z loga se v sekci už nepoužívá. Typy, lint, 41 testů prošly, ověřeno v Chromu 1440 a 390 px, 0 chyb v konzoli. Nenasazeno.
- **Soubory:** `src/content/cs.ts`, `src/components/sections/Benefits.tsx`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-12-07 – Odstraněny značky za produktem (Alteno, Vizeon, ZakazIQ)
- **Co:** Zrušen pás značek pod sekcí Kdo za tím stojí (`BrandMarquee`), sloupec „Značky“ v patičce (patička má tři sloupce), věta „Značky za produktem: …“ v `/llms.txt`, pole `site.brands` a typ `Brand`, texty `cs.about.brands` a `cs.footer.brandsTitle`, CSS animace `marquee` a loga v `public/brands/`.
- **Proč:** Na pokyn zadavatele. Nahrazuje brief 6.10 (pás značek) a 6.11 (odkazy na značky v patičce).
- **Dopad:** Na webu nezůstala žádná nekonečná animace. Zmínky Alteno a Vizeon v příběhu zakladatele (`cs.about.story`) zůstaly, nejde o pás značek. Lint, typy a build prošly.
- **Soubory:** `src/components/sections/About.tsx`, `src/components/sections/BrandMarquee.tsx` (smazán), `src/components/layout/SiteFooter.tsx`, `src/config/site.ts`, `src/content/cs.ts`, `src/app/llms.txt/route.ts`, `src/app/globals.css`, `public/brands/` (smazáno), `AGENTS.md`, `memory/memory.md`

### 2026-12-07 – Odstraněn citát zakladatele v „Proč to řešit“
- **Co:** Smazán úvodní citát „Když jsme rozjížděli Alteno, obvolávali jsme účetní kvůli novým zakázkám. Všichni řešili to samé.“ i s podpisem „Kryštof Sobotka, CEO“. Sekce začíná rovnou blokem „Co se děje dnes“ (bez horního odsazení navíc).
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Klíč `cs.proc.story` zrušen, z `Problem.tsx` odstraněn nepoužitý import `site`. Příběh o Alteno zůstává jen v sekci O mně. Brief 6.2 upraven na tři kroky.
- **Soubory:** `src/components/sections/Problem.tsx`, `src/content/cs.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-22 – Upgrade Next.js 16.3.8 → 16.4.2
- **Co:** `next` a `eslint-config-next` zvednuté na 16.4.2 (přesná verze). `npm audit --omit=dev` bez nálezů.
- **Proč:** kritické zranitelnosti 16.3.8 (GHSA-2464-fhr4-w9xw, GHSA-673q-mjm6-r5xr, GHSA-p3m5-59mp-jv5r), rozhodnutí zadavatele.
- **Dopad:** bezpečnost webu i dema (`.claude/security/AUDIT-LOG.md`). Samostatná větev `oprava/next-16.4.2` z `main` pro ostrý web, stejná změna i ve větvi `faze/F0-priprava`. Ověřeno: lint, typy, testy, build bez varování, `next start` (stránky, 404, sitemap, OG, CSP s nonce na všech skriptech), Chromium bez chyb v konzoli a s načteným formulářem. WebKit neověřen (není nainstalovaný). Nasazeno 2026-10-22 (`35685bd`, větev sloučená do `main`), živý web ověřen, viz `AUDIT-LOG.md`.
- **Soubory:** `package.json`, `package-lock.json`, `AGENTS.md`, `.claude/security/STATE.md`, `.claude/security/AUDIT-LOG.md`, `memory/memory.md`

### 2026-10-22 – Skill web-externi-audit-oprava
- **Co:** Vznikl skill `web-externi-audit-oprava` (SKILL.md, `scripts/audit-check.sh`, `reference/nalezy.md`, `reference/opravy-v-kodu.md`). Zdroj je `~/Documents/claude skills/web-externi-audit-oprava/`, kopie v `.claude/skills/`.
- **Proč:** Na pokyn zadavatele, aby se výpisy externích auditů webu v budoucnu zpracovaly od analýzy po opravu se stejným postupem.
- **Dopad:** Izolované, kód webu se nemění. Skript jen čte (curl, dig, validátor W3C, volitelně Lighthouse). Při změně jedné kopie aktualizovat i druhou.
- **Soubory:** `.claude/skills/web-externi-audit-oprava/`

### 2026-10-22 – Druhá externí kontrola: posuvníky, odložený formulář
- **Co:** Posuvníky kalkulačky mají `aria-valuenow` už v HTML ze serveru (W3C chyba, 4×). Formulář (Zod + RHF, ~103 kB) se stahuje až při přiblížení sekce Kontakt (IntersectionObserver, 800 px), ne při načtení stránky. Zástupný blok formuláře má i informaci o zpracování osobních údajů s odkazem, takže je vidět bez JS a před načtením formuláře.
- **Proč:** Na pokyn zadavatele po další externí kontrole.
- **Dopad:** Lighthouse na produkci: mobil 90, desktop 99, přístupnost 100, tedy skóre kontroly (62/77, kontrasty, dotykové plochy) se z mého měření nepotvrdilo, pravděpodobně jde o PSI s throttlingem. Falešné poplachy: „Google Analytics“ (na webu žádné měření není) a `unsafe-eval` v CSP (v produkci jen `style-src 'unsafe-inline'`, DECISIONS #003). Hlavní příčina několika nálezů (security.txt, og:image rozměry, jazyk): apex `prvotka.cz` ve Vercelu pořád přesměrovává 308 na `www`, ale canonical, og:url a og:image mířejí na apex. Přepnutí primární domény zatím neprovedeno (zamítnuto při pokusu přes CLI, musí zadavatel ve Vercelu). `Počet obrázků` v kontrole je obsahová věc, neřešeno. Lint, typy, 41 testů, build prošly, chování ověřeno v Chromu přes `next start`. Nenasazeno.
- **Soubory:** `src/components/ui/slider.tsx`, `src/components/sections/ContactFormLoader.tsx`, `memory/memory.md`

### 2026-10-22 – Nálezy externí kontroly: JSON-LD, llms.txt, cache
- **Co:** JSON-LD poskytovatele má `email`, `telephone`, `contactPoint` a `sameAs` ze `site.profiles` (zatím prázdné, nevykreslí se). Přibyl `/llms.txt` (`src/app/llms.txt/route.ts`, text jen ze `site.ts` a `cs.ts`). `next.config.ts` posílá `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` pro `/ceo.jpg` a `/brands/*`.
- **Proč:** Na pokyn zadavatele po externí kontrole webu (SPF, vizitka pro vyhledávače, rychlost).
- **Dopad:** Adresa v JSON-LD záměrně není (rozhodnutí 2026-10-04). HTML se dál necachuje, protože nonce v CSP vyžaduje dynamický render. `/_next/static/immutable/*` už cache měl. Kontrola uvádí 105 kB nepoužitého JS: Motion i formulář se už načítají odloženě, další dělení by byl zásah do struktury komponent, nic jsem nepřepisoval. V kódu neřešeno: SPF, DKIM a DMARC (DNS je u WEDOSu, nastavuje zadavatel, viz Otevřené otázky). Lint, typy, 41 testů a build prošly, hlavičky a JSON-LD ověřené přes `next start`. Nenasazeno.
- **Soubory:** `src/config/site.ts`, `src/lib/jsonLd.ts`, `src/app/llms.txt/route.ts`, `next.config.ts`, `memory/memory.md`, `.claude/security/AUDIT-LOG.md`

### 2026-10-05 – Doména `prvotka.cz` v konfiguraci
- **Co:** `site.domain` je `prvotka.cz` místo `[DOMÉNA]`. `siteUrl()` tím vrací `https://prvotka.cz` pro metadata, canonical, sitemapu, robots a JSON-LD. Obchodní podmínky ukazují „Web: prvotka.cz“. `security.txt` má platný `Canonical`, `.env.example` a `STATE.md` bez placeholderu domény.
- **Proč:** Pokyn zadavatele (napsal „provtka.cz“, bráno jako překlep schválené `prvotka.cz`). Varianta bez www na základě rozhodnutí zadavatele.
- **Dopad:** Nasazeno 2026-10-05 (`3696f40`, READY, ověřeno Chromium + WebKit na produkci, 0 chyb, 0 porušení CSP). DNS ověřeno 2026-10-05: doména je připojená ve Vercelu, ale primární je teď `www.prvotka.cz` a apex na ni přesměrovává 308. Před nasazením téhle změny musí zadavatel ve Vercelu přepnout primární doménu na `prvotka.cz`. Ověřeno: typy, testy.
- **Soubory:** `src/config/site.ts`, `public/.well-known/security.txt`, `.env.example`, `.claude/security/STATE.md`, `memory/memory.md`

### 2026-10-05 – Obchodní podmínky: záloha 40 %, doplatek 60 %
- **Co:** V oddílu Cena a platba je místo zálohy 30 % / doplatku 70 % (převzato z Vizeonu) záloha 40 % před zahájením prací a doplatek 60 % po předání.
- **Proč:** Rozhodnutí zadavatele.
- **Dopad:** Izolované, jen text obchodních podmínek. Stejný poměr musí být v šabloně nabídky a v zálohových fakturách.
- **Soubory:** `src/content/cs.ts`, `memory/memory.md`

### 2026-10-05 – Doladění ochrany osobních údajů a obchodních podmínek, formulář bez zaškrtávátka
- **Co:** Formulář: zaškrtávátko souhlasu zrušené, pod tlačítkem je věta „Odesláním formuláře berete na vědomí, jak zpracovávám osobní údaje.“ s odkazem. Ukazatel vyplnění je „x/6“, `consent` zmizel ze schématu, testů i textů, nepoužívaná komponenta `ui/checkbox.tsx` smazaná. Ochrana osobních údajů: údaj o povinnosti poskytnutí údajů a důsledcích (čl. 13 odst. 2 písm. e) GDPR), účel a právní základ čl. 6 odst. 1 písm. c) pro daňové doklady, uchování faktur podle daňových předpisů, datum úpravy 5. 10. 2026. Obchodní podmínky: účinnost od 5. 10. 2026, smlouva vzniká potvrzením nabídky, nabídka odkazuje na podmínky (§ 1751 OZ), práce a termín běží od připsání zálohy, kdo platí poplatky služby třetí strany, výpověď správy 3 měsíce pro obě strany od 1. dne následujícího měsíce, po skončení správy předání aplikace na hosting klienta a vrácení dat, smazání dat do 30 dní, licence časově neomezená, role dalšího zpracovatele u účetní kanceláře, e-mail jako písemná forma. FAQ „Co když nás to omezí? Můžeme skončit?“ má odpověď, zůstává nepublikovaná.
- **Proč:** Na pokyn zadavatele. Zadavatel rozhodl: věta místo zaškrtávátka, výpověď 3 měsíce, předání + smazání, účinnost dnes. Ostatní úpravy doplňují chybějící zákonné náležitosti.
- **Dopad:** Formulář (brief část 8 upravený: tabulka polí, „3/6“). Ověřeno: typy, lint, 41 testů, Chromium 360 a 1440 px na dev serveru bez vodorovného scrollu, texty i věta pod formulářem se vykreslují. V konzoli dev serveru je varování o chybějícím `key` v `CustomShowcase` (sekce Na míru), se změnou nesouvisí, neopraveno. Na portu 3000 běží starý build (`next-server`) se `[MÍSTO PODNIKÁNÍ]`, není aktuální.
- **Soubory:** `src/content/cs.ts`, `src/components/sections/ContactForm.tsx`, `src/components/ui/checkbox.tsx` (smazán), `src/lib/contactSchema.ts`, `src/lib/contactSchema.test.ts`, `src/app/actions/contact.test.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-04 – Odstraněna věta „Vývoj vede Kryštof Sobotka, autor Alteno a Vizeon.“
- **Co:** V sekci Kdo za tím stojí už se pod příběhem nezobrazuje věta o tom, kdo vede vývoj. `about.team` je `null`, pokud neplatí `site.hasTeam === true`, a `About` ho pak nevykreslí. Varianta „Pod vedením zkušených programátorů.“ pro `hasTeam: true` zůstává.
- **Proč:** Pokyn zadavatele. Odchylka od briefu (část 1, záložní varianta věty o týmu).
- **Dopad:** Ověřeno: typy. Otevřená otázka `site.hasTeam` platí dál.
- **Soubory:** `src/content/cs.ts`, `src/components/sections/About.tsx`, `memory/memory.md`

### 2026-10-04 – Obchodní podmínky: kde aplikace běží
- **Co:** Oddíl Provoz a správa má místo placeholderu `[KDE APLIKACE BĚŽÍ]` dvě varianty: na hostingu klienta (provoz odpovídá klient, zásahy podle hodinové sazby) nebo u poskytovatele se sjednanou měsíční správou. Varianta je v nabídce.
- **Proč:** Rozhodnutí zadavatele.
- **Dopad:** Netýká se `dataStaysOnPremise`. I na hostingu klienta může vytěžování běžet přes cloudové AI, slib o datech dál chybí. Ověřeno: typy, vykreslení na dev serveru.
- **Soubory:** `src/content/cs.ts`, `memory/memory.md`

### 2026-10-04 – Text obchodních podmínek
- **Co:** Stránka `/obchodni-podminky` má místo placeholderu text v 15 oddílech. Předlohou byly obchodní podmínky Vizeonu od zadavatele, upravené pro produkt: smluvní stranou je OSVČ, jen podnikatelé, rozsah podle publikované FAQ „Co je v ceně?“, import provádí klient, předání a kontrola výstupů (odpovědnost za účetní údaje nese klient, podle briefu), omezení náhrady škody, osobní údaje ve fakturách klienta (role zpracovatele, čl. 28 GDPR, mlčenlivost). Proti Vizeonu změněno: zveřejnění klienta v portfoliu jen s písemným souhlasem (Vizeon má opt-out, kolidovalo by s pravidlem pro případovou studii), oddíl o hostingu nahrazený oddílem Provoz a správa s placeholdery, bez ceny a výše správy (`showPrice: false`), vypuštěné datum účinnosti čl. 9 a přechodné ustanovení. `LegalPage` vykreslí placeholder i v řádku s datem.
- **Proč:** Na pokyn zadavatele. Odchylka od briefu (část 11, „právní texty negeneruj“): předlohu dodal zadavatel.
- **Dopad:** `noindex` zůstává. Otevřená otázka s placeholdery a body k potvrzení. Ověřeno: typy, lint, 42 testů, vykreslení na dev serveru (15 oddílů, 5 viditelných placeholderů). Responzivitu v prohlížeči jsem neověřoval, používá stejnou komponentu jako ochrana osobních údajů.
- **Soubory:** `src/content/cs.ts`, `src/components/layout/LegalPage.tsx`, `src/app/obchodni-podminky/page.tsx`, `memory/memory.md`

### 2026-10-04 – Text ochrany osobních údajů
- **Co:** Stránka `/ochrana-osobnich-udaju` má místo placeholderu text v 10 oddílech (správce, údaje, účel, právní základ, doba uchování, příjemci, práva, uplatnění, cookies, změny). Předlohou byl text Vizeonu od zadavatele, upravený podle skutečnosti: údaje z formuláře včetně firmy, počtu faktur a programu, technické logy hostingu, poptávky se na webu neukládají, bez cookies a cookie lišty, Vercel a Resend jako zpracovatelé z USA, schránka jako kategorie příjemce. Lhůta pro vyřízení žádosti opravena podle čl. 12 odst. 3 GDPR (1 měsíc + 2 měsíce místo 30 + 60 dnů). `LegalPage` umí volitelný obsah (číslované oddíly na linkách, e-mail a uoou.cz jako odkazy), obchodní podmínky zůstávají placeholder.
- **Proč:** Na pokyn zadavatele. Odchylka od briefu (část 11, „právní texty negeneruj“): text dodal zadavatel jako předlohu.
- **Dopad:** Blokér Fáze 9 je obsahově vyřešený, čeká na schválení a rozhodnutí o checkboxu (Otevřené otázky). `noindex` zůstává. Ověřeno: typy, lint, 42 testů, build, Chromium + WebKit 360/768/1440 px bez vodorovného scrollu a bez chyb v konzoli. Znak § je v podmnožině písma (Latin-1).
- **Soubory:** `src/content/cs.ts`, `src/components/layout/LegalPage.tsx`, `src/app/ochrana-osobnich-udaju/page.tsx`, `memory/memory.md`

### 2026-10-04 – Z placeholderu videa odstraněn štítek „[VIDEO 2 MIN]“
- **Co:** V sekci „Kdo za tím stojí“ zůstal v rámečku videa jen text „Video připravujeme“, štítek `[VIDEO 2 MIN]` zmizel včetně klíče `tag` v `cs.ts`.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Izolované. Rámeček má dál pevný `aspect-ratio`, přehrávač se vykreslí po vyplnění `site.videoSrc`. Lint, typecheck a testy prošly, nenasazeno.
- **Soubory:** `src/components/sections/About.tsx`, `src/content/cs.ts`, `memory/memory.md`

### 2026-10-04 – Telefon ve formuláři je povinný
- **Co:** Pole Telefon v kontaktním formuláři je povinné (9–15 číslic), na klientu i na serveru. Ukazatel vyplnění je „x/7“, štítek „(povinné)“, v e-mailu z formuláře zmizelo „neuvedeno“. Testy upravené, přibyl test na prázdný telefon.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Formulář a Server Action, brief část 8 (tabulka polí, ukazatel). Nižší konverze formuláře je možná, telefon je bariéra pro část návštěvníků.
- **Soubory:** `src/lib/contactSchema.ts`, `src/components/sections/ContactForm.tsx`, `src/app/actions/contact.ts`, `src/lib/contactSchema.test.ts`, `src/app/actions/contact.test.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-04 – Seznam účetních programů: POHODA, Money S3, ABRA, HELIOS, PREMIER system
- **Co:** `site.accountingPrograms` rozšířeno z POHODA na pět programů. V dema „Výstup přesně pro váš program“ zmizel čip `[DALŠÍ PROGRAMY PO OVĚŘENÍ]`, přepínač nabízí všech pět. FAQ „Které účetní programy podporujete?“ přepsáno na „Výstup nastavujeme pro … Import před předáním vyzkoušíme na vašich reálných fakturách.“ Workflow nahoře dál ukazuje jako příklad POHODA (`mainProgram`).
- **Proč:** Na pokyn zadavatele, který seznam dodal.
- **Dopad:** Odpadla věta „teď máme ověřený import jen do POHODA“, web už neříká, že je ověřená jen jedna. Čipy v kontaktním formuláři (`contactSchema.ts`) zůstaly POHODA · Money S3 · ABRA · Jiný, HELIOS a PREMIER system tam zatím nejsou.
- **Soubory:** `src/config/site.ts`, `src/content/cs.ts`, `src/components/sections/CustomDemos.tsx`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-04 – Potvrzeno oddělení přístupu podle klientů
- **Co:** Placeholder `[OVĚŘIT, ZDA NABÍZÍME]` v kartě „Přístup jen pro vaše lidi“ nahrazen větou „U kanceláře lze přístup rozdělit podle klientů.“ Stejná úprava v `PROJECT-BRIEF.md`. Otevřená otázka smazána.
- **Proč:** Zadavatel potvrdil, že aplikace oddělení podle klientů umí.
- **Dopad:** Izolované, jen text sekce Na míru. Nově je to veřejný slib, při realizaci zakázky pro kancelář ho nutno splnit.
- **Soubory:** `src/content/cs.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-04 – Odstraněno „[MÍSTO PODNIKÁNÍ]“
- **Co:** Pole `address` odstraněno z `site.ts`, z patičky a z věty o provozovateli v právních stránkách. Patička: jméno, IČO, nejsem plátce DPH, rok.
- **Proč:** Na pokyn zadavatele, místo podnikání na webu nechce uvádět.
- **Dopad:** Odchylka od `PROJECT-BRIEF.md` (6.11, blokery). Právní riziko § 435 OZ zapsáno do „Záměrně neudělané“.
- **Soubory:** `src/config/site.ts`, `src/components/layout/SiteFooter.tsx`, `src/content/cs.ts`, `memory/memory.md`

### 2026-10-04 – Přeformulování věty „Co můžete čekat“ v kontaktu
- **Co:** `contact.expect.honest` změněno z „Nezávazně. Když pro vás aplikace nedává smysl, řeknu vám to.“ na „Hovor vás k ničemu nezavazuje. Pokud vám aplikace nepomůže, řeknu vám to na rovinu.“
- **Proč:** Na pokyn zadavatele, původní věta působila kostrbatě.
- **Dopad:** Jen text, žádná logika ani struktura. Smysl (nezávaznost a poctivost) zůstal.
- **Soubory:** `src/content/cs.ts`, `memory/memory.md`

### 2026-10-04 – Fotka CEO místo placeholderu
- **Co:** Fotka Kryštofa Sobotky (`public/ceo.jpg`, ořez 4:5, 1200×1500, metadata odstraněna) nahradila placeholder v sekci „Kdo za tím stojí“ a malý placeholder „[FOTO]“ u kontaktních údajů. Obě přes `next/image`, alt „Kryštof Sobotka, CEO“. Klíče `photoPlaceholder` z `cs.ts` smazány.
- **Proč:** Na pokyn zadavatele. Snímek je nezávazný, z kavárny. Doporučil jsem časem vyměnit za čistší portrét, výměna je jen záměna souboru.
- **Dopad:** CSP beze změny (`img-src 'self'`, optimalizace jde přes `/_next/image`). Video zůstává placeholderem. Lint, typecheck, testy a build prošly.
- **Soubory:** `public/ceo.jpg`, `src/components/sections/About.tsx`, `src/components/sections/Contact.tsx`, `src/content/cs.ts`

### 2026-10-04 – Commit, push a nasazení na Vercel
- **Co:** Commit `e1bcba7` (e-mail `krystof@prvotka.cz`, `security.txt`, `.env.example`, paměť) pushnutý na `main` do GitHubu. Push spustil automatické produkční nasazení projektu `prvotka-landing`, stav READY na `prvotka-landing.vercel.app`. Před commitem prošly lint, typy, 41 testů a build.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Web je veřejně dostupný na `.vercel.app` adrese, vlastní doména `prvotka.cz` k projektu připojená není. Nasazeno s `/styleguide` (noindex, zakázáno v robots.txt) a právními stránkami jen s placeholderem. Odeslání ostrého formuláře z nasazené verze zatím neověřeno.
- **Soubory:** `memory/memory.md`

### 2026-10-04 – Odeslání kontaktního formuláře ověřeno lokálně
- **Co:** Na `npm run dev` odeslán testovací formulář (údaje „TEST s.r.o.“, odpověď na `test@example.com`). Web zobrazil potvrzení, Resend přijal e-mail bez chyby a zadavatel potvrdil, že e-mail přišel. Založen `.env.local` (necommitovaný) s `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` a `CONTACT_TO_EMAIL`.
- **Proč:** Na pokyn zadavatele, formulář nebyl dosud ověřen end-to-end.
- **Dopad:** Kód formuláře se neměnil. Zadavatel později potvrdil, že proměnné `RESEND_API_KEY`, `CONTACT_TO_EMAIL` a `CONTACT_FROM_EMAIL` nastavil i ve Vercelu (neověřeno z mé strany, odeslání z nasazené verze zatím netestováno). Ostré spuštění stále blokuje rate limit (DECISIONS #005) a text ochrany osobních údajů. Konzole bez chyb.
- **Soubory:** `.env.local` (mimo git), `memory/memory.md`

### 2026-10-04 – Odstranění API klíče z .env.example
- **Co:** V `.env.example` (sledovaný v gitu) byl vyplněný skutečný `RESEND_API_KEY`. Hodnota vrácena na prázdnou. Klíč zůstává jen v `.env.local` (ignorovaný gitem). `CONTACT_TO_EMAIL` a `CONTACT_FROM_EMAIL` zůstávají nastavené na `krystof@prvotka.cz`.
- **Proč:** Tajemství nesmí být v souboru, který se commituje. Do historie se nedostal (ověřeno přes `git log -S`), takže rotace klíče není nutná, pokud soubor nikam nešel mimo lokální disk.
- **Dopad:** Žádný na běh webu. Skutečné hodnoty patří do Vercelu a `.env.local`.
- **Soubory:** `.env.example`, `memory/memory.md`

### 2026-10-04 – E-mail krystof@prvotka.cz na webu
- **Co:** `site.email` změněn z placeholderu `[E-MAIL]` na `krystof@prvotka.cz`. Adresa se zobrazuje jako odkaz `mailto:` v sekci Kontakt, u formuláře a v `<noscript>` záložce. V `security.txt` je stejná adresa jako kontakt.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Doména `prvotka.cz` zatím není registrovaná, takže schránka nefunguje, dokud se nezaloží doména a e-mail. Adresát formuláře `CONTACT_TO_EMAIL` se nastavuje zvlášť ve Vercelu a touto změnou se nezměnil. `security.txt` pořád není platný kvůli `Canonical`.
- **Soubory:** `src/config/site.ts`, `public/.well-known/security.txt`, `.claude/security/STATE.md`, `memory/memory.md`

### 2026-10-03 – Nový perex sekce Na míru
- **Co:** Perex `#na-miru` změněn z „Každou aplikaci stavíme pro jednu firmu. Nekupujete krabicový program, na který si musíte zvyknout. Postavíme ho kolem toho, jak u vás s fakturami opravdu pracujete.“ na „Žádný krabicový program, kterému se musíte přizpůsobit. Aplikaci stavíme jen pro vaši kancelář, podle toho, jak u vás s fakturami opravdu pracujete.“
- **Proč:** Na pokyn zadavatele, původní text byl kostrbatý: „Postavíme ho“ se gramaticky vázalo ke krabicovému programu a „pro jednu firmu“ se nehodilo k nadpisu „pro vaši kancelář“. Zamítnuté varianty: „Nedostanete krabicový program… a nikdo jiný ji mít nebude.“, „Aplikaci nestavíme pro trh, ale pro vaši kancelář…“.
- **Dopad:** Jen text, žádná nová fakta. Individuální přístup teď nese „jen pro vaši kancelář“.
- **Soubory:** `src/content/cs.ts`, `memory/memory.md`

### 2026-10-03 – Animace kroků „Jak spolu postupujeme“
- **Co:** Kroky v pásu sekce Na míru se při prvním vstupu do viewportu odhalí postupně 1 → 2 → 3 → 4 (vyjetí zdola a zprůhlednění, 0,6 s mezi kroky). Šipka mezi kroky se dokreslí zleva k dalšímu kroku. Nová klientská komponenta `ProcessSteps.tsx` nad `useOneShotTimeline`.
- **Proč:** Na pokyn zadavatele: lehké animace „za prvé, za druhé, za třetí, za čtvrté“.
- **Dopad:** Jeden běh, cca 2,5 s, pak klid, bez tlačítka „Přehrát znovu“. Server, vypnutý JavaScript a `prefers-reduced-motion` vykreslí všechny kroky hned. Po hydrataci se kroky schovají bez přechodu, teprve pak čekají na viewport. Jen třídy Tailwindu, žádné inline styly, CSP beze změny. Ověřeno v Playwrightu (průběh, reduced motion, bez chyb v konzoli).
- **Soubory:** `src/components/sections/ProcessSteps.tsx`, `src/components/sections/Custom.tsx`, `memory/memory.md`

### 2026-10-03 – Zvýrazněný postup „Jak spolu postupujeme“ v sekci Na míru
- **Co:** Čtyři kroky spolupráce přesunuté z přilepeného levého sloupce do samostatného pásu přes celou šířku hned pod nadpisem a perexem. Pás jako list papíru (`bg-sheet`, stín, akcentní horní linka), velké serifové číslice v akcentu propojené šipkami (od 1024 px), každý krok má jednoslovný titulek (Rozbor, Nastavení, Zkouška, Předání) a původní větu. Na mobilu číslo vlevo vedle textu, od 640 px 2 × 2, od 1024 px 4 vedle sebe. Nadpis a perex sekce jsou nově vedle sebe nad pásem. V přilepeném sloupci zůstalo tlačítko „Domluvit hovor“ a počítadlo 01 / 05, na mobilu je tlačítko pod body.
- **Proč:** Na pokyn zadavatele: postup má být výrazný a pochopitelný na první pohled. V přilepeném sloupci zvětšit nešel, sloupec už byl skoro na výšku okna.
- **Dopad:** `cs.custom.steps` je pole objektů `{ title, text }`. Titulky kroků jsou odvozené z textu zadavatele, žádná nová fakta. Levý sloupec `CustomShowcase` je pod 1024 px skrytý a `intro` je volitelné. Ověřeno 360, 768 a 1440 px bez vodorovného posunu a bez chyb v konzoli.
- **Soubory:** `src/components/sections/Custom.tsx`, `src/components/sections/CustomShowcase.tsx`, `src/content/cs.ts`, `memory/memory.md`

### 2026-10-03 – Nový nadpis sekce Na míru
- **Co:** Nadpis `#na-miru` změněn z „Aplikace postavená pro vaši kancelář, ne pro všechny“ na „Aplikace navržená přesně pro *vaši kancelář*“. Perex beze změny, individuální přístup nese věta „Každou aplikaci stavíme pro jednu firmu“.
- **Proč:** Na pokyn zadavatele. Zamítnuté varianty: „Vaše kancelář. Vaše procesy. Vaše aplikace.“ (šablonovitá trojice), „Pro každou kancelář tvoříme řešení na míru.“ (generická fráze), „…pro váš byznys/firmu“ (stránka cílí na kanceláře, „firma“ by se pletla s jejich klienty).
- **Dopad:** Jen text. Nadpis bez tečky jako většina nadpisů sekcí.
- **Soubory:** `src/content/cs.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-03 – Úprava věty příběhu v „Proč to řešit“
- **Co:** Věta nad nadpisem sekce „Proč to řešit“ zní nově „Když jsme rozjížděli Alteno, obvolávali jsme účetní kvůli novým zakázkám. Všichni řešili to samé.“
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Jen text. Formulace „všichni“ je tvrzení zadavatele. Příběh v sekci O mně („Skoro v každé jsem narazil…“) zůstal beze změny.
- **Soubory:** `src/content/cs.ts`, `memory/memory.md`

### 2026-10-03 – Odstraněn perex sekce Kontakt
- **Co:** Odstavec pod nadpisem sekce Kontakt („Na tomhle projektu mě nejvíc baví…“) smazán z obsahu i z komponenty, pod nadpisem rovnou následují kontaktní údaje a formulář.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Sekce Kontakt nemá úvodní text. Slib „na rovinu řeknu, jestli se to vyplatí“ teď na stránce zůstává jen v bodu „Co můžete čekat“ (Nezávazně. Když pro vás aplikace nedává smysl, řeknu vám to.).
- **Soubory:** `src/content/cs.ts`, `src/components/sections/Contact.tsx`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-03 – Nový nadpis a perex sekce Kontakt
- **Co:** Nadpis „Projdeme spolu, jestli se vám to vyplatí“ nahrazen „Postavím aplikaci přesně pro vaši kancelář“. Perex v první osobě ukazuje zaujetí projektem: každá kancelář je jiná, aplikace se staví kolem jejího provozu a před předáním se testuje na jejích reálných fakturách. Slib „na rovinu řeknu, jestli se to vyplatí“ zůstal na konci.
- **Proč:** Na pokyn zadavatele, původní verze byla „strašně povrchní“ a chtěl víc nadšení do projektu samotného.
- **Dopad:** Jen texty sekce Kontakt. Žádná nová fakta, test na reálných fakturách je už v FAQ „Co je v ceně“. Účetní programy perex záměrně nezmiňuje, ověřená je jen POHODA.
- **Soubory:** `src/content/cs.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-03 – Telefon +420 604 837 333
- **Co:** `site.phone` v `src/config/site.ts` změněn z placeholderu `[TELEFON]` na `+420 604 837 333`.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Telefon se zobrazuje v sekci Kontakt jako odkaz `tel:+420604837333`. Patička ani JSON-LD telefon nečtou. Repo je veřejné, číslo je tedy veřejné i v kódu.
- **Soubory:** `src/config/site.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-03 – Přestavba grafu kalkulačky a nelineární posuvník faktur
- **Co:** Graf místo jedné vlnité čáry kumulativní úspory ukazuje dvě kumulativní čáry nákladu (ruční přepis dnes, kontrola s aplikací), plocha mezi nimi je úspora s popiskem „ušetříte“. Nad grafem výkaz pro vybraný měsíc (dnes / s aplikací / ušetříte), měsíc se vybírá myší, dotykem i klávesnicí (`role="slider"`, šipky, Home/End, PageUp/Down). Při změně vstupů čáry plynule přejdou (350 ms, při omezených animacích hned). Osa Y má hysterezi (přepočet až při přetečení nebo poklesu pod třetinu), takže víc faktur = viditelně vyšší čáry, dřív se osa přeškálovala a obrázek zůstal stejný. Rovné čáry místo „načrtnutých“. Osa má jednotku Kč a kulaté dílky, miliony s desetinným místem. Při `showPrice` se k čáře s aplikací přičte cena a správa a návratnost je průsečík. Posuvník faktur je nelineární (`INVOICE_STOPS` v `savings.ts`: do 300 po 10, do 1 000 po 25, dál po 100) s popisky 300 a 1 000 na skutečné pozici. Levá karta kalkulačky už se nenatahuje na výšku pravého sloupce (`lg:self-start`).
- **Proč:** Na pokyn zadavatele, graf „absolutně nefungoval a nedával smysl“: jedna přímka z nuly, osa se při každé změně přeškálovala, takže vypadal pořád stejně, a nic nesrovnával. Posuvník faktur měl běžné hodnoty 100–500 v prvních milimetrech.
- **Dopad:** `SavingsPoint` má nová pole `manualCost` a `checkCost`, prop `description` grafu zrušený (popis si graf skládá sám). Texty grafu v `cs.ts` přepsané. Cena se dál nikde neukazuje. CSP beze změny. Odchylka od briefu 6.6 („načrtnutá“ linka, „jen kumulativní úspora“) zapsaná do `PROJECT-BRIEF.md`. Ověřeno: typy, lint, 41 testů, Playwright Chromium + WebKit na 360/768/1024/1440 px s omezenými animacemi i bez nich, bez vodorovného scrollu, bez chyb v konzoli, ovládání klávesnicí.
- **Soubory:** `src/lib/savings.ts`, `src/lib/savings.test.ts`, `src/components/sections/SavingsChart.tsx`, `src/components/sections/CalculatorWidget.tsx`, `src/content/cs.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-03 – Oprava CI: typecheck a audit závislostí
- **Co:** Skript `typecheck` nově spouští nejdřív `next typegen` (v CI chyběl generovaný typ `LayoutProps`). `shadcn` přesunut z `dependencies` do `devDependencies`, protože jde o CLI a jeho tranzitivní zranitelnost (`braces`) shazovala `npm audit --omit=dev`.
- **Proč:** první běh workflow `security` na GitHubu selhal ve dvou jobech.
- **Dopad:** bezpečnost (AUDIT-LOG). Runtime ani build se nemění, `@import "shadcn/tailwind.css"` se při buildu dál načte, protože dev závislosti se při buildu instalují.
- **Soubory:** `package.json`, `package-lock.json`, `.claude/security/AUDIT-LOG.md`, `AGENTS.md`

### 2026-10-03 – Nahrání projektu na veřejný GitHub
- **Co:** Vytvořen první commit celého projektu a veřejné repo `sobotkakrystof5-png/prvotka-landing` (větev `main`, remote `origin`).
- **Proč:** na pokyn zadavatele.
- **Dopad:** repo je veřejné, tedy i `PROJECT-BRIEF.md`, `memory/`, `.claude/` a `AGENTS.md` jsou veřejně čitelné. Tajemství v repu nejsou, `.env*` je ignorované, v git je jen `.env.example`.
- **Soubory:** celý repozitář

### 2026-10-03 – Volba domény prvotka.cz
- **Co:** Zadavatel zvolil doménu `prvotka.cz`. Kontrola dostupnosti přes Vercel ukázala volné .cz, .com, .app, .io, .ai, .eu, .net, .online, u .cz ale výsledek není spolehlivý (Vercel .cz neprodává). V kódu se zatím nic nezměnilo, `site.domain` zůstává placeholder.
- **Proč:** Na pokyn zadavatele. Doménu do `site.ts` nepíšu před registrací, protože by canonical, sitemap a OG začaly mířit na neexistující adresu.
- **Dopad:** Po registraci: `site.domain`, `AGENTS.md`, `.env.example`, ověřená doména v Resend (SPF, DKIM, DMARC, doporučena subdoména pro odesílání), `security.txt`. Izolované do té doby.
- **Soubory:** `memory/memory.md`

### 2026-10-03 – IČO 29977231
- **Co:** `site.ico` v `src/config/site.ts` změněno z placeholderu `[IČO]` na `29977231` (kontrolní součet IČO sedí).
- **Proč:** Na pokyn zadavatele.
- **Dopad:** IČO se zobrazuje v patičce, v kontaktní sekci a ve větě o provozovateli (`cs.legal.operator`) na právních stránkách. Do JSON-LD se nepřidávalo (zatím ho tam nic nečte). Ověřeno: typy, výskyt na lokálním webu.
- **Soubory:** `src/config/site.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-03 – Popis ZakazIQ: klientský rezervační systém
- **Co:** Popis ZakazIQ v pásu značek změněn z „po objednání v něm sledujete průběh zavedení, domlouváte termíny a dáváte zpětnou vazbu“ na „klientský rezervační systém“.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Jen text v pásu značek (patička popisy nezobrazuje). Ověřeno: typy.
- **Soubory:** `src/config/site.ts`, `PROJECT-BRIEF.md`, `memory/memory.md`

### 2026-10-03 – Loga značek Alteno, Vizeon, ZakazIQ a URL ZakazIQ
- **Co:** Placeholder `[URL ZAKAZIQ]` odstraněn, ZakazIQ odkazuje na `https://www.zakaziq.cz` (web přesměruje na přihlášení). V pásu značek a v patičce jsou místo textových názvů loga (`alt` = název značky). Loga jsou lokální SVG v `public/brands/`, převzatá z webů značek: Alteno = původní SVG z hlavičky alteno.cz, světlá část přebarvená na `ink` #1A1916, tyrkysová #2DD4BF zůstala. Vizeon = wordmark „VIZEON“ z Cormorant Garamond 300 (písmo z vizeon.cz), prostrkání 0,1 em, převedený na křivky, barva `ink`, bez sloganu „Vize. Vývoj. Výsledky.“ (v malé velikosti nečitelný). ZakazIQ = ikona (čtyři čtverce v gradientu #1B3868 → #23478B) + „ZakazIQ“ z Inter 600 na křivkách, barva #1B3868, podle přihlašovací stránky zakaziq.cz. `Brand` v `site.ts` má nové pole `logo` (src, šířka, výška v pásu; patička 0,7×). Klíč `about.brands.urlPlaceholder` z `cs.ts` smazán.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** CSP se neměnila (`img-src 'self'`, loga jsou lokální). `next/image` s `unoptimized`, SVG se servírují beze změny. Výšky log jsou vyrovnané na stejnou optickou výšku písma. Ověřeno: typy, lint, 38 testů, Chromium 1470 px (pás i patička), bez chyb v konzoli. Mobil 360 px vizuálně neověřen. Zda je zakaziq.cz správná adresa, potvrdí zadavatel.
- **Soubory:** `public/brands/alteno.svg`, `public/brands/vizeon.svg`, `public/brands/zakaziq.svg`, `src/config/site.ts`, `src/content/cs.ts`, `src/components/sections/BrandMarquee.tsx`, `src/components/layout/SiteFooter.tsx`, `PROJECT-BRIEF.md`, `AGENTS.md`, `memory/memory.md`

### 2026-10-03 – Přestavba sekce Co vám to přinese
- **Co:** Nový nadpis „Víc faktur za den, víc času na *podnikání*“ a perex místo „Stejná práce, dvě verze“. Šest řádků podle přínosů (Čas, Faktur za den, Peníze, Chyby, Přehled, Bezpečnost), každý „Dnes, ručně“ proti Prvotce s tučným výsledkem a vysvětlením. Sloupec Prvotky je list papíru (`sheet`, akcentní horní linka, `shadow-paper`) s logem v záhlaví, odrážky jsou fajfka ze znaku loga. Na mobilu místo záložek Ručně/S aplikací karta na řádek, kde je vidět obojí. Poznámka pod čarou odkazuje na `#kalkulacka`.
- **Proč:** Na pokyn zadavatele, původní nadpis nedával smysl a tabulka byla suchá. Zaměření na čas, peníze, víc faktur za den, čas na podnikání, bezpečnost a přehled.
- **Dopad:** Bez čísel (nejsou změřená). Řádek Bezpečnost slibuje jen přístup pro vlastní lidi, při `dataStaysOnPremise === true` se sám přepne na „Faktury neopustí vaši firmu“. Řádek Cena dál jen při `showPrice`. Ověřeno: typy, lint, 38 testů, Chromium 360/768/1440 px bez vodorovného scrollu a bez chyb v konzoli.
- **Soubory:** `src/components/sections/Benefits.tsx`, `src/content/cs.ts`, `memory/memory.md`

### 2026-10-03 – Zvýraznění „Startup pro účetní kanceláře“ v heru
- **Co:** Řádek nad nadpisem heru už není drobný popisek (`type-label`, 12 px), ale štítek: mono písmo 13–14 px tučně v `accent-strong`, podklad `accent-soft`, akcentní rámeček a tečka. Text beze změny.
- **Proč:** Na pokyn zadavatele, pozice startupu pro účetní má být vidět hned. Drobná výjimka z rozhodnutí „Úvod zůstává beze změny“, na výslovný pokyn.
- **Dopad:** Jen vzhled řádku nad nadpisem. Ověřeno: typy, lint, Chromium 360 a 1440 px bez vodorovného scrollu a bez chyb v konzoli.
- **Soubory:** `src/components/sections/Hero.tsx`, `memory/memory.md`

### 2026-10-03 – Logo místo názvu Prvotka v textu stránky
- **Co:** Každý výskyt `site.name` ve viditelném textu se vykresluje jako logo (znak + nápis) přes `BrandName`, napojené ve `withPlaceholders`, takže platí i pro budoucí texty. Týká se nadpisu „Proto vznikl Prvotka.“, titulku okna aplikace (zrušen tam samostatný znak, byl by dvakrát) a uzlu 2 workflow. Logo má velikost a účaří okolního písma, interpunkce za ním se neodtrhne, čtečky a vyhledávače dostanou text „Prvotka“ (`sr-only`).
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Titulek záložky, metadata, OG alt, `aria-label` a JSON-LD zůstávají textem, logo tam nejde. V textu se používá varianta `compact` (silnější pravá hrana). Ověřeno: typy, lint, 38 testů, build, Chromium 360 a 1440 px bez vodorovného scrollu a bez chyb v konzoli.
- **Soubory:** `src/components/motifs/Placeholder.tsx`, `src/components/motifs/LogoMark.tsx`, `src/components/sections/AppWindow.tsx`

### 2026-10-03 – Logo Prvotka (varianta 2) v SVG
- **Co:** Znak z návrhu zadavatele (patkový dřík P, přeložený roh faktury, tenká hrana, fajfka) byl ručně překreslený do SVG a porovnaný s předlohou. Nápis „Prvotka“ je převedený na křivky z Newsreader 400 opsz 72 (písmo webu), prostrkání −60/2000 em, s kerningem. Bez konstrukčních linek a sloganu. Nasazeno v navbaru a patičce (`LogoFull`), v uzlu 2 workflow a v okně aplikace (`LogoMark compact`), na `/styleguide`, ve faviconu a v OG obrázku. Samostatné soubory jsou v `src/assets/brand/`. Starý dočasný znak z `DocIcons.tsx` byl smazán.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Hlavička, patička, favicon, OG, workflow. Varianta `compact` má silnější pravou hranu, protože pod 24 px tenká hrana mizela. Ve faviconu se fajfka při 16 px slévá, při 32 px je čitelná. Barva je `ink` (předloha je tmavě zelená). Nápis se při změně `site.name` nezmění. Ověřeno: typy, lint, 38 testů, build bez varování, Chromium 360 a 1440 px bez vodorovného scrollu a bez chyb v konzoli, OG vrací PNG. CSP se neměnila.
- **Soubory:** `src/components/motifs/LogoMark.tsx`, `src/components/motifs/DocIcons.tsx`, `src/components/layout/Logo.tsx`, `src/components/demo/Workflow.tsx`, `src/components/sections/AppWindow.tsx`, `src/app/styleguide/page.tsx`, `src/app/opengraph-image.tsx`, `src/app/icon.svg`, `src/assets/brand/`, `AGENTS.md`

### 2026-10-03 – Název produktu: Prvotka
- **Co:** Rozhodnutý název produktu je Prvotka. `site.name` v `src/config/site.ts` změněn z placeholderu `[NÁZEV]` na `"Prvotka"`. V dokumentaci (`PROJECT-BRIEF.md`, `CLAUDE.md`, `AGENTS.md`) nahrazeny prozaické zmínky `[NÁZEV]` (sekce 1, 4 a popis sekce Proč to řešit/workflow) skutečným jménem; kódová ukázka v briefu zůstala s placeholderem, protože zdrojem pravdy je `site.ts`.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** V kódu šlo jen o jednu konstantu, všechny texty na stránce ji čtou přes `site.name`, žádný další výskyt v `src/` nebyl natvrdo. Typecheck bez chyb. Doména, e-mail, telefon, IČO a sídlo zůstávají placeholdery.
- **Soubory:** `src/config/site.ts`, `PROJECT-BRIEF.md`, `CLAUDE.md`, `AGENTS.md`, `memory/memory.md`

### 2026-10-03 – Zvýraznění perexu v heru
- **Co:** Perex heru je v plné barvě textu (dřív tlumený) s akcentní linkou vlevo. Pointa „Vy jen zkontrolujete a naimportujete.“ je na vlastním řádku, tučně v akcentní barvě. V `cs.ts` rozdělený na `hero.lead` a `hero.leadPoint`, text beze změny.
- **Proč:** Na pokyn zadavatele, aby si klient perexu všiml.
- **Dopad:** Jen vzhled perexu. Ověřeno: typy, lint, desktop 1320 px bez chyb v konzoli. Mobil 360 px vizuálně neověřen.
- **Soubory:** `src/components/sections/Hero.tsx`, `src/content/cs.ts`, `memory/memory.md`

### 2026-10-03 – Zvýraznění citátu CEO v „Proč to řešit“
- **Co:** Citát „Když jsme rozjížděli Alteno…“ je větší (serif až 2.6rem), má velkou akcentní uvozovku „ nad textem, silnější akcentní linku vlevo a podpis se jménem tučně a „CEO“ jako štítek.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Jen vzhled úvodu sekce, text beze změny. Ověřeno na desktopu 1470 px, mobil 360 px vizuálně neověřen.
- **Soubory:** `src/components/sections/Problem.tsx`, `memory/memory.md`

### 2026-10-03 – Přestavba „Proč to řešit“, kalkulačka nahoru, příběh a hodnota
- **Co:** Sekce Proč to řešit přepsaná na příběh ve čtyřech krocích: hlas zakladatele (Alteno), nadpis o bolesti + 3 krátké body ve velkém písmu, živá ukázka ručního přepisu s překlepem (`ManualRetype.tsx`), „Proto vznikl [NÁZEV]“ a okno aplikace ve stylu Docker Desktop (`AppWindow.tsx`, `appWindowTimeline.ts` + test). Obě ukázky přes nový `src/lib/useOneShotTimeline.ts` (jeden běh do 5 s, koncový stav na serveru a při omezených animacích). Kalkulačka přesunutá hned za problém, hlavní vstup je počet faktur, výstup jako výkaz (dnes / s aplikací / rozdíl, Kč ročně, pracovní dny); `savings.ts` rozšířený o `checkHoursPerMonth`, náklady a `workDaysSavedPerYear` + testy. Nové pořadí sekcí a navbaru. Z tabulky Co vám to přinese vypadly časové řádky. Na míru má postup ve 4 krocích, Kdo za tím stojí a Kontakt nové texty (příběh, hodnota). Pozadí s čísly rozšířené o obrysy souborů PDF/ISDOCX/SKEN a úryvky ISDOC (Úvod, Proč to řešit, Kalkulačka). Opraveno: pevná mezera před „Kč“ za číslem nefungovala, když za „Kč“ následovala interpunkce nebo konec textu (`typography.ts`, `\b` za „č“). Opraveno varování React o `key` v sekci Na míru (prvky v poli props ze serverové do klientské komponenty, jen v dev režimu).
- **Proč:** Na pokyn zadavatele. „17 h“ nebylo ověřené a nic neříkalo, texty byly malé a dlouhé. Zadavatel chce, aby účetní na první pohled poznal problém, hned si spočítal svá čísla, viděl, že dostane aplikaci, a pochopil příběh a hodnotu.
- **Dopad:** Struktura (pořadí sekcí, navbar), obsah, animace (dvě nové, obě jednorázové). Ověřeno: lint, typy, 38 testů, build. Chromium i WebKit 360/768/1024/1440 px bez vodorovného scrollu, s i bez `prefers-reduced-motion`. Produkční build bez chyb v konzoli a bez porušení CSP. Lighthouse mobil Performance 90, Accessibility 100, Best Practices 100, SEO 100, CLS 0. CSP ani vstupy se neměnily.
- **Soubory:** `src/components/sections/Problem.tsx`, `ManualRetype.tsx`, `AppWindow.tsx`, `appWindowTimeline.ts`, `appWindowTimeline.test.ts`, `Calculator.tsx`, `CalculatorWidget.tsx`, `Custom.tsx`, `HowItWorks.tsx`, `Hero.tsx`, `src/components/motifs/MarginFigures.tsx`, `DocIcons.tsx`, `ReplayButton.tsx`, `src/lib/useOneShotTimeline.ts`, `src/lib/savings.ts`, `src/lib/savings.test.ts`, `src/lib/sections.ts`, `src/lib/typography.ts`, `src/app/page.tsx`, `src/app/globals.css`, `src/content/cs.ts`, `PROJECT-BRIEF.md`, `AGENTS.md`

### 2026-10-02 – Výkon: lokální písma, odložený formulář, animace bez Motion v heru
- **Co:** Písma přešla na lokální podmnožiny přes `next/font/local` (130 kB místo 311 kB). Funkce Motion se načítají asynchronně, `<Mark>` a čísla v okraji běží bez Motion, formulář se stahuje až po hydrataci. Uzly workflow přestavěny na „roztažené tlačítko“ (WCAG 2.5.3), čekající uzly už neztlumují text (kontrast). Lighthouse mobil z 80 na 90–91, Accessibility z 97 na 100.
- **Proč:** Definice hotového chce Performance ≥ 90 a Accessibility ≥ 95 na mobilu. Nefungovalo: samotné vypnutí preloadu písem (79–81) a odložení formuláře bez zmenšení písem (76–79).
- **Dopad:** Výkon, přístupnost. Při novém znaku mimo podmnožinu písma je nutné písmo stáhnout znovu.
- **Soubory:** `src/app/layout.tsx`, `src/assets/fonts/`, `src/components/motion/`, `src/components/motifs/Mark.tsx`, `src/components/motifs/MarginFigures.tsx`, `src/components/sections/ContactFormLoader.tsx`, `src/components/demo/Workflow.tsx`, `src/app/globals.css`

### 2026-10-02 – Ověření v prohlížečích a opravy
- **Co:** Playwright (Chromium + WebKit) na 360/768/1024/1440 px a s `prefers-reduced-motion`. Opraveno: porušení CSP `script-src eval` od Zodu (`z.config({ jitless: true })`), hydratační chyba React #418 při omezených animacích (vlastní `usePrefersReducedMotion`), `upgrade-insecure-requests` rozbíjející lokální test v Safari (jen u HTTPS), zavřené odpovědi FAQ viditelné kvůli `forceMount`, ořezy na 1024 px v heru, workflow a kalkulačce, nečitelné popisky grafu na mobilu, razítko přes částku ve workflow, přesah logu z hera do další sekce.
- **Proč:** Definice hotového (konzole a CSP čisté v Chrome i Safari, responzivita 360–1440).
- **Dopad:** Bezpečnost (CSP v2, `.claude/security/CSP-LOG.md`), přístupnost, responzivita.
- **Soubory:** `src/proxy.ts`, `src/lib/contactSchema.ts`, `src/lib/usePrefersReducedMotion.ts`, `src/components/ui/accordion.tsx`, sekce v `src/components/`

### 2026-10-02 – Implementace Fází 1–8 (lokálně)
- **Co:** Založený Next.js 16.3.8 projekt (create-next-app, shadcn/ui Radix, Motion, RHF, Zod, Resend, Vitest), `git init` ve složce projektu. Nonce CSP v `src/proxy.ts`, hlavičky v `next.config.ts`, `.claude/security/` (STATE, DECISIONS #001–006, CSP-LOG, AUDIT-LOG, `security-check.sh`), `security.txt`, CI workflow, `.env.example`. Design tokeny v `globals.css`, motivy (linkování, okraj účetní knihy s čísly sekcí, razítko, Mark, čísla v okraji), `/styleguide`. Všech 10 sekcí podle briefu včetně workflow se stavovým automatem, dema s pěti fakturami, ukázek „Na míru“, kalkulačky (`src/lib/savings.ts`), pásu značek, FAQ a formuláře se Server Action. Právní stránky jako placeholder, 404, metadata, OG obrázek s latin-ext písmem, sitemap, robots, JSON-LD (ProfessionalService, SoftwareApplication, FAQPage jen s publikovanými otázkami). Texty v `src/content/cs.ts` podle `humanize-text-cs`.
- **Proč:** Na pokyn zadavatele „kompletní implementace“. Pokyn byl brán jako schválení Fáze 0 a vynechání zastávek po fázích. Nevratné kroky (commit, GitHub, nasazení, nové závislosti mimo stack) se neprovedly.
- **Dopad:** Celý projekt. Návrhy ke schválení ve Fázi 2: písmo Newsreader místo Fraunces/Instrument Serif (design-taste-frontend je zakazuje jako nejčastější „AI“ volby, brief je uváděl jen jako příklad), tokeny `warn-ink` #8F4E14 a `field-border` #857C6C (kontrast spočítaný), nové tokeny `sheet` a `warn-soft`, jeden rádius 3 px. `cn` z balíčku `cn` (součást shadcn presetu). `@types/node` zvednuté na 24 kvůli Vitest 5.
- **Soubory:** `package.json`, `next.config.ts`, `src/`, `public/.well-known/security.txt`, `.claude/security/`, `.github/workflows/security.yml`, `.env.example`, `.gitignore`, `vitest.config.ts`, `components.json`

### 2026-10-02 – Přejmenování briefu a sjednocení AGENTS.md
- **Co:** `project-brief-prompt.md` přejmenován na `PROJECT-BRIEF.md`. `AGENTS.md` přepsán podle skutečného stavu (příkazy, stack s verzemi, struktura, přepínače, env proměnné včetně `CONTACT_FROM_EMAIL`, Next.js blok, který vkládá `next dev`). `memory/index.md` aktualizován.
- **Proč:** Přejmenování odsouhlasené v plánu Fáze 0. AGENTS.md obsahoval návrhy `[NÁVRH]`/`[POTVRDIT]`, které implementace rozhodla.
- **Dopad:** Dokumentace. `memory/pravidla.md` pořád odkazuje na starý název (mění se jen na pokyn zadavatele, viz Otevřené otázky).
- **Soubory:** `PROJECT-BRIEF.md`, `AGENTS.md`, `memory/index.md`, `memory/memory.md`

### 2026-10-02 – Brief verze 1.1: rozhodnutí z analýzy Fáze 0
- **Co:** Do `project-brief-prompt.md` se zapsala rozhodnutí z analýzy briefu: Next.js 16 a `proxy.ts`, Tailwind 4 `@theme`, Vercel Hobby, git repo, `site.address`, náhrada `seo-ai-risk-guard`, tokeny `warn-ink`/`field-border`, kalkulačka bez ceny, odkaz na video jen s videem, dynamické číslování sekcí, rate limit bez paměti, CSP `style-src`, privacy text jako blokér Fáze 9, stav v `memory.md` místo `CLAUDE.md` část 5. Úvod briefu má souhrn „Změny ve verzi 1.1“.
- **Proč:** Na pokyn zadavatele, odsouhlasený plán realizace (Fáze 0).
- **Dopad:** Stack (verze Next.js), bezpečnost (CSP, rate limit), právo (privacy, patička), design (2 nové tokeny), kalkulačka. `AGENTS.md` a `memory/index.md` ještě nejsou sjednocené, soubor briefu ještě není přejmenovaný.
- **Soubory:** `project-brief-prompt.md`, `memory/memory.md`

### 2026-10-02 – Workflow animace „Od PDF faktury do účetnictví“
- **Co:** Do briefu přibyla v části 6.3 workflow animace ve stylu n8n: 4 uzly s ikonami (PDF faktura → systém `[NÁZEV]` → ISDOCX → účetní program) propojené spoji, po kterých putuje dokument. Doplněno do částí 3 (vlastní SVG ikony PDF/ISDOCX), 7 (povolené animace) a 12 (Fáze 3). Tři textové kroky pod demem zrušeny. Shrnutí animací v `CLAUDE.md` část 4, prvek v `AGENTS.md` část 5. Opraveny zastaralé zmínky „brief je prázdný“.
- **Proč:** Na pokyn zadavatele. Spouštění jednou, umístění nad demem a štítek „ISDOCX“ zvolil zadavatel.
- **Dopad:** Sekce „Jak to funguje“ má dvě animace za sebou. Uzel 4 nesmí slibovat automatické zaúčtování, import provádí účetní. Motion `style` atributy a CSP viz `AGENTS.md` část 9.
- **Soubory:** `project-brief-prompt.md`, `CLAUDE.md`, `AGENTS.md`, `memory/index.md`, `memory/memory.md`

### 2026-10-02 – Instalace skillu design-taste-frontend (taste-skill)
- **Co:** Do `.claude/skills/design-taste-frontend/` přibyl `SKILL.md` (v2, experimentální) a licence MIT z github.com/leonxlnx/taste-skill, commit `ce26fc2` (2026-09-26). Soubor je beze změn. Rozpory se zadáním (krémový podklad, serify, picsum, Simple Icons, vymyšlená loga a čísla, tmavý režim, GSAP) jsou vypsané v `AGENTS.md`, část 10.
- **Proč:** Na pokyn zadavatele.
- **Dopad:** Design budoucích sekcí. Nová závislost ani změna stacku nevznikla. Aktualizace skillu znamená ruční nové stažení a porovnání.
- **Soubory:** `.claude/skills/design-taste-frontend/`, `AGENTS.md`, `memory/index.md`, `memory/memory.md`

### 2026-10-02 – Přepis AGENTS.md na úplný technický kontext
- **Co:** `AGENTS.md` přepsán podle konvence agents.md: příkazy, stack, aktuální a navržená struktura, obsah stránky a přepínače `site`, design, konvence kódu, definice hotového, bezpečnostní pravidla, skills, git a hranice Vždy / Nejdřív se zeptej / Nikdy. Neznámé údaje jsou `[PLACEHOLDER]`, návrhy označené `[NÁVRH]`.
- **Proč:** Na pokyn zadavatele, aby měl každý AI nástroj úplný kontext i bez `CLAUDE.md`.
- **Dopad:** Bezpečnostní blok v `CLAUDE.md` už neodkazuje na neexistující pravidla. Hranice v `AGENTS.md` se částečně překrývají s částí 3 `CLAUDE.md`, při změně pravidla upravit obojí. Obsahová část vychází jen z `CLAUDE.md`, protože zadání je prázdné.
- **Soubory:** `AGENTS.md`, `memory/memory.md`

### 2026-10-02 – Zapojení paměťového systému
- **Co:** Vznikly `memory/index.md`, `memory/pravidla.md`, `memory/memory.md` a `AGENTS.md`. Průběžný stav (rozhodnutí, otevřené otázky, záměrně neudělané) se přesunul z části 5 `CLAUDE.md` sem, stack a struktura do `AGENTS.md`. `CLAUDE.md` načítá paměť přes `@import`. Smazána prázdná složka `.memory/`.
- **Proč:** Na pokyn zadavatele, aby paměť navazovala na celý projekt v každé session.
- **Dopad:** `CLAUDE.md` části 0, 2, 4 a 5. Šablona `web-project-brief` už nezakládá stav v `CLAUDE.md`, pokud projekt má `memory/`.
- **Soubory:** `memory/index.md`, `memory/pravidla.md`, `memory/memory.md`, `AGENTS.md`, `CLAUDE.md`, `.claude/skills/web-project-brief/assets/claude-md-template.md`

### 2026-10-02 – Instalace projektových skills
- **Co:** Do `.claude/skills/` přibylo 8 skills: `web-security-setup`, `web-security-review`, `web-security-audit`, `web-security-memory`, `web-project-brief`, `project-memory-system`, `humanize-text-cs`, `seo-keyword-cluster-architect`. `web-project-brief` rozdělen ze single-file exportu na `SKILL.md` + `assets/`. Bezpečnostní šablony přesunuty do `web-security-setup/templates/`.
- **Proč:** Na pokyn zadavatele, zdroj je složka `~/Desktop/claude skills`.
- **Dopad:** Izolované, kód webu zatím neexistuje.
- **Soubory:** `.claude/skills/`
