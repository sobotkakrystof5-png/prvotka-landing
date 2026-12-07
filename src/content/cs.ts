import { site } from "@/config/site";
import { deepTypo } from "@/lib/typography";

/**
 * Všechny texty webu v jednom souboru (brief, část 9).
 *
 * Pravidla pro úpravy:
 * - Čísla jen z briefu (část 1). Každé číslo má na stránce zdroj nebo poznámku.
 * - Žádné pomlčky jako spojka uprostřed věty, žádné „nicméně“, „klíčový“, „revoluční“.
 * - Neznámý údaj zůstává jako `[PLACEHOLDER]` a na stránce je vidět.
 * - Texty závislé na přepínačích v `site` se vybírají tady, komponenty je jen vykreslí.
 * - Nové texty projdou skillem `humanize-text-cs`.
 */

const programs = site.accountingPrograms.join(", ");
const mainProgram = site.accountingPrograms[0] ?? "[ÚČETNÍ PROGRAM]";

/** Věta o týmu jen při `site.hasTeam === true`, jinak se nevykreslí. */
const teamLine = site.hasTeam ? "Pod vedením zkušených programátorů." : null;

const priceLine = `od ${new Intl.NumberFormat("cs-CZ").format(site.price)} Kč jednorázově (nejsem plátce DPH)`;
const feeLine =
  site.monthlyFee === null
    ? "správa [VÝŠE SPRÁVY] Kč měsíčně"
    : `správa ${new Intl.NumberFormat("cs-CZ").format(site.monthlyFee)} Kč měsíčně`;

/** Text o datech ve dvou variantách (brief, část 1). Při `null` se bod nevykreslí. */
const dataPromise =
  site.dataStaysOnPremise === true
    ? {
        title: "Faktury neopustí vaši firmu",
        text: "Aplikace běží na vašem serveru a faktury zpracovává u vás. Data vašich klientů nikam neposíláme.",
        faq: "Nikam. Aplikace běží na vašem serveru a faktury zpracovává u vás.",
      }
    : site.dataStaysOnPremise === false
      ? {
          title: "Víte, kudy data tečou",
          text: "Údaje z faktur čte AI služba [NÁZEV SLUŽBY A UMÍSTĚNÍ SERVERŮ]. Přesně vám ukážu, co se kam posílá a co se ukládá.",
          faq: "Údaje z faktur čte AI služba [NÁZEV SLUŽBY A UMÍSTĚNÍ SERVERŮ]. Co se kam posílá a jak dlouho se to drží, vám ukážu v prvním hovoru.",
        }
      : null;

const raw = {
  meta: {
    title: `Faktury z PDF, skenů a fotek do ISDOC | ${site.name}`,
    description:
      "Aplikace na míru pro účetní kanceláře. Převede faktury v PDF, skenech i fotkách do ISDOC pro váš účetní program. Vy jen zkontrolujete a naimportujete.",
    ogAlt: `${site.name}: faktury, které už nikdo nepřepisuje`,
    ogSubtitle: "PDF, skeny i fotky faktur do ISDOC",
  },

  skipLink: "Přeskočit na obsah",

  nav: {
    label: "Hlavní navigace",
    home: `${site.name}, na úvod stránky`,
    links: {
      "jak-to-funguje": "Jak to funguje",
      "na-miru": "Na míru",
      kalkulacka: "Úspora",
      "kdo-za-tim-stoji": "O nás",
      faq: "Časté dotazy",
      kontakt: "Kontakt",
    },
    cta: "Kontaktní formulář",
    openMenu: "Otevřít menu",
    closeMenu: "Zavřít menu",
    menuTitle: "Menu",
    menuDescription: "Odkazy na části stránky",
  },

  /** Názvy sekcí ve štítcích „(02) Proč to řešit“. */
  sectionNames: {
    uvod: "Úvod",
    proc: "Proč to řešit",
    "jak-to-funguje": "Jak to funguje",
    "na-miru": "Na míru",
    prinos: "Co vám to přinese",
    kalkulacka: "Kalkulačka úspor",
    "pripadova-studie": "Případová studie",
    "kdo-za-tim-stoji": "Kdo za tím stojí",
    faq: "Časté dotazy",
    kontakt: "Kontakt",
  },

  /** Jedna výzva v celé stránce, všude stejný popisek. */
  cta: "Domluvit hovor",
  sample: "Ukázka",

  hero: {
    eyebrow: "Startup pro účetní kanceláře",
    title: "Faktury, které už nikdo *nepřepisuje*",
    lead: "Postavíme vaší kanceláři aplikaci, která převede PDF, skeny i fotky faktur do ISDOC pro váš účetní program.",
    // Pointa perexu, v heru vykreslená výrazněji.
    leadPoint: "Vy jen zkontrolujete a naimportujete.",
    // Jen při `site.videoSrc`. Formulaci „s námi“ sladit s `hasTeam`.
    videoLink: "Seznamte se s námi (2 min)",
    log: {
      title: "Záznam zpracování",
      caption: "Řádky jsou ilustrativní, nejde o záznam ze skutečného provozu.",
      rows: [
        { label: "faktura_dodavatel_0425.pdf", status: "načteno" },
        { label: "Dodavatel, IČO, DIČ", status: "vyčteno" },
        { label: "14 položek, 2 sazby DPH", status: "vyčteno" },
        { label: "Součty a DPH", status: "sedí", ok: true },
        { label: `ISDOC pro ${mainProgram}`, status: "připraveno k importu", final: true },
      ],
    },
  },

  proc: {
    title: "Každou fakturu dnes někdo přepisuje *ručně*.",
    items: [
      "Faktury chodí v PDF, jako sken i fotka z mobilu.",
      "Účetní program chce ISDOC. Tak se to přepisuje.",
      "Překlep v částce se najde až při kontrole. Pokud vůbec.",
    ],
    retype: {
      label: "Ruční přepis jedné faktury",
      source: "Faktura, sken",
      target: "Účetní program, nový doklad",
      invoice: {
        heading: "Faktura č. 2026045",
        lines: [
          ["Dodavatel", "Dodavatel A s.r.o."],
          ["IČO", "12345678"],
          ["DIČ", "CZ12345678"],
          ["Vystaveno", "15. 9. 2026"],
        ],
        total: ["Celkem k úhradě", "12 480,00 Kč"],
      },
      // `typed` je to, co účetní skutečně napíše. U částky přehodí dvě číslice.
      fields: [
        { label: "Dodavatel", typed: "Dodavatel A s.r.o." },
        { label: "IČO", typed: "12345678" },
        { label: "Číslo faktury", typed: "2026045" },
        { label: "Celkem", typed: "12 840,00 Kč", correct: "12 480,00 Kč" },
      ],
      saved: "Doklad uložen",
      note: "Přehozené číslice. Nikdo si jich nevšiml.",
      screenReader: "Ukázka: při ručním přepisu faktury se z částky 12 480,00 Kč stalo 12 840,00 Kč a nikdo si toho nevšiml.",
      replay: "Přehrát znovu",
    },
    turn: {
      title: `Proto vznikl ${site.name}.`,
      text: "Pro každou kancelář stavíme aplikaci zvlášť, podle toho, jak k vám faktury chodí a v čem účtujete. Cíl je pokaždé stejný: ať vás přepisování nestojí čas ani peníze. Aplikace faktury přečte, zkontroluje a připraví ISDOC. Vám zůstane kontrola a import.",
    },
    app: {
      label: "Takhle vypadá aplikace, kterou dostanete",
      sample: "Ukázka s vymyšlenými daty",
      title: site.name,
      search: "Hledat dodavatele, číslo nebo datum",
      drop: "Přetáhněte faktury sem",
      nav: [
        { key: "all", label: "Faktury" },
        { key: "review", label: "Ke kontrole" },
        { key: "export", label: "Export ISDOCX" },
        { key: "archive", label: "Archiv" },
      ],
      columns: { file: "Soubor", supplier: "Dodavatel", status: "Stav" },
      status: {
        uploaded: "Nahráno",
        extracting: "Vytěžuje se",
        checking: "Kontrola součtů",
        ready: "ISDOCX připraveno",
        attachment: "Převzato z přílohy",
        warning: "Součet nesedí",
        duplicate: "Už zpracováno",
      },
      // Data jako v demu sekce Jak to funguje (Dodavatel A až E), vymyšlená.
      rows: [
        {
          id: "a",
          file: "faktura_2026045.pdf",
          kind: "PDF",
          supplier: "Dodavatel A s.r.o.",
          outcome: "ready",
          fields: [
            ["IČO", "12345678"],
            ["Číslo faktury", "2026045"],
            ["Vystaveno", "15. 9. 2026"],
            ["Celkem", "12 480,00 Kč"],
          ],
        },
        {
          id: "b",
          file: "sken_0003.pdf",
          kind: "Sken",
          supplier: "Dodavatel B s.r.o.",
          outcome: "ready",
          fields: [
            ["IČO", "87654321"],
            ["Číslo faktury", "2026112"],
            ["Vystaveno", "3. 9. 2026"],
            ["Celkem", "5 082,00 Kč"],
          ],
        },
        {
          id: "c",
          file: "IMG_2214.jpg",
          kind: "Fotka",
          supplier: "Dodavatel C s.r.o.",
          outcome: "ready",
          fields: [
            ["IČO", "11111111"],
            ["Číslo faktury", "20260871"],
            ["Vystaveno", "8. 9. 2026"],
            ["Celkem", "2 072,00 Kč"],
          ],
        },
        {
          id: "d",
          file: "faktura_2026318.pdf",
          kind: "ISDOC",
          supplier: "Dodavatel D s.r.o.",
          outcome: "attachment",
          fields: [
            ["IČO", "23456789"],
            ["Číslo faktury", "2026318"],
            ["Vystaveno", "11. 9. 2026"],
            ["Celkem", "30 976,00 Kč"],
          ],
        },
        {
          id: "e",
          file: "faktura_2026207.pdf",
          kind: "PDF",
          supplier: "Dodavatel E s.r.o.",
          outcome: "warning",
          fields: [
            ["IČO", "34567890"],
            ["Číslo faktury", "2026207"],
            ["Vystaveno", "12. 9. 2026"],
            ["Celkem", "10 796,00 Kč"],
          ],
        },
        {
          id: "f",
          file: "faktura_2026045.pdf",
          kind: "PDF",
          supplier: "Dodavatel A s.r.o.",
          outcome: "duplicate",
          fields: [
            ["IČO", "12345678"],
            ["Číslo faktury", "2026045"],
            ["Vystaveno", "15. 9. 2026"],
            ["Celkem", "12 480,00 Kč"],
          ],
        },
      ],
      notes: {
        ready: "Údaje sedí. ISDOCX je připravený k importu.",
        attachment: "Faktura už ISDOC přílohu měla. Aplikace ji jen převzala a nic znovu nevytěžovala.",
        warning: "Součet položek je 10 769,00 Kč, na faktuře stojí 10 796,00 Kč. Zkontrolujte ji před importem.",
        duplicate: "Tuhle fakturu už aplikace jednou zpracovala, takže ji podruhé nepustí do exportu.",
      },
      detailTitle: "Vytěžené údaje",
      empty: "Klikněte na fakturu v seznamu a uvidíte, co z ní aplikace vyčetla.",
      emptyFilter: "Tady teď nic není.",
      replay: "Přehrát znovu",
      live: {
        running: "Aplikace zpracovává nahrané faktury.",
        done: "Hotovo. Čtyři faktury jsou připravené, jedna čeká na kontrolu a jedna duplicita se přeskočila.",
      },
    },
    next: {
      question: "Kolik hodin to stojí vaši kancelář?",
      link: "Spočítejte si to",
    },
  },

  howItWorks: {
    title: "Od PDF faktury do účetnictví",
    lead: "Nahoře vidíte, kudy jedna faktura projde. Pod tím si vyzkoušíte pět typů faktur, které účetním chodí na stůl.",
    workflow: {
      label: "Průběh zpracování jedné faktury",
      controls: { pause: "Pauza", resume: "Pokračovat", replay: "Spustit znovu" },
      hint: "Najeďte na krok nebo ho vyberte a řeknu vám, co se v něm děje.",
      status: { waiting: "čeká", active: "běží", done: "hotovo" },
      nodes: [
        {
          key: "pdf",
          title: "PDF faktura",
          caption: "Přijde e-mailem, jako sken nebo fotka",
          file: "faktura_2026045.pdf",
          detail:
            "Faktura vstoupí do aplikace tak, jak ji klient poslal. Hodí se PDF, sken i fotka z telefonu, nahrát jich můžete víc najednou.",
        },
        {
          key: "system",
          title: site.name,
          caption: "Vytěží údaje a zkontroluje součty",
          engine: "vytěžení",
          detail:
            "Aplikace vyčte dodavatele, IČO, číslo faktury, data a částky. Pak přepočítá součty a DPH a podezřelé hodnoty označí.",
          fields: [
            { label: "Dodavatel", value: "Dodavatel s.r.o." },
            { label: "IČO", value: "12345678" },
            { label: "Číslo faktury", value: "2026045" },
            { label: "Datum", value: "15. 9. 2026" },
            { label: "Částka", value: "12 480,00 Kč" },
          ],
          stamp: "DPH ověřeno",
        },
        {
          key: "isdocx",
          title: "ISDOCX",
          caption: "Soubor připravený k importu",
          detail:
            "Z vytěžených údajů vznikne ISDOCX. Když faktura ISDOC přílohu už měla, aplikace ji jen převezme a nic znovu nevytěžuje.",
          lines: [
            "<isdoc:Invoice>",
            "  <ID>2026045</ID>",
            "  <IssueDate>2026-09-15</IssueDate>",
            "  <PayableAmount>12480.00</PayableAmount>",
            "</isdoc:Invoice>",
          ],
        },
        {
          key: "program",
          title: "Účetní program",
          caption: "Vy zkontrolujete a naimportujete",
          programs: mainProgram,
          ready: "připraveno k importu",
          detail: `Soubor je připravený k importu do programu ${mainProgram}. Import děláte vy, nic se nezaúčtuje samo.`,
        },
      ],
    },
    demo: {
      title: "Vyzkoušejte si to na pěti fakturách",
      columns: { input: "Přijde na stůl", process: "Aplikace zpracuje", output: "Odejde hotové" },
      idle: "Vyberte vlevo fakturu. Ukážu vám, co s ní aplikace udělá.",
      idleMobile: "Vyberte nahoře fakturu. Ukážu vám, co s ní aplikace udělá.",
      idleOutput: "Tady se objeví výsledek.",
      sampleNote: "Ukázka s vymyšlenými daty",
      fieldsTitle: "Vytěžené údaje",
      ready: "ISDOC připraven k importu",
      stampOk: "Součty sedí",
      stampWarn: "Zkontrolovat",
      attachment: "Data převzata z přílohy, nic se nevytěžovalo znovu.",
      warning: "Součet položek nesedí s celkovou částkou. Zkontrolujte před importem.",
      warningFix: "Údaj můžete před exportem opravit.",
      flaggedNote: (sum: string) => `Součet položek: ${sum}`,
      /*
       * Případy dema. Vymyšlená data: IČO záměrně nemají platný kontrolní
       * součet a kód banky 0000 neexistuje, takže nemůžou kolidovat se
       * skutečnou firmou. `checkFrom` = index kroku, kdy začíná kontrola.
       */
      cases: [
        {
          id: "pdf",
          title: "Faktura v PDF",
          hint: "běžná faktura od dodavatele",
          file: "faktura_2026045.pdf",
          steps: ["Načítám PDF", "Čtu dodavatele, IČO a DIČ", "Čtu položky a sazby DPH", "Kontroluji součty a DPH", "Připravuji ISDOC"],
          checkFrom: 3,
          outcome: "done",
          fields: [
            ["Dodavatel", "Dodavatel A s.r.o."],
            ["IČO", "12345678"],
            ["DIČ", "CZ12345678"],
            ["Číslo faktury", "2026045"],
            ["Vystaveno", "15. 9. 2026"],
            ["Splatnost", "29. 9. 2026"],
            ["Účet", "1234567890/0000"],
            ["Celkem", "12 480,00 Kč"],
          ],
        },
        {
          id: "scan",
          title: "Sken z kanceláře",
          hint: "naskenovaný papír",
          file: "sken_0003.pdf",
          steps: ["Načítám sken", "Čtu text z naskenované stránky", "Čtu dodavatele, položky a DPH", "Kontroluji součty a DPH", "Připravuji ISDOC"],
          checkFrom: 3,
          outcome: "done",
          fields: [
            ["Dodavatel", "Dodavatel B s.r.o."],
            ["IČO", "87654321"],
            ["DIČ", "CZ87654321"],
            ["Číslo faktury", "2026112"],
            ["Vystaveno", "3. 9. 2026"],
            ["Splatnost", "17. 9. 2026"],
            ["Účet", "9876543210/0000"],
            ["Celkem", "5 082,00 Kč"],
          ],
        },
        {
          id: "photo",
          title: "Fotka z telefonu",
          hint: "klient poslal fotku",
          file: "IMG_2214.jpg",
          steps: ["Načítám fotku", "Čtu text z fotky", "Čtu dodavatele, položky a DPH", "Kontroluji součty a DPH", "Připravuji ISDOC"],
          checkFrom: 3,
          outcome: "done",
          fields: [
            ["Dodavatel", "Dodavatel C s.r.o."],
            ["IČO", "11111111"],
            ["DIČ", "CZ11111111"],
            ["Číslo faktury", "20260871"],
            ["Vystaveno", "8. 9. 2026"],
            ["Splatnost", "22. 9. 2026"],
            ["Účet", "1111111111/0000"],
            ["Celkem", "2 072,00 Kč"],
          ],
        },
        {
          id: "isdoc",
          title: "Faktura s ISDOC přílohou",
          hint: "data už v ní jsou",
          file: "faktura_2026318.pdf",
          steps: ["Načítám PDF", "Hledám přílohu ISDOC", "Příloha nalezena", "Přebírám údaje z přílohy"],
          checkFrom: 99,
          outcome: "attachment",
          fields: [
            ["Dodavatel", "Dodavatel D s.r.o."],
            ["IČO", "23456789"],
            ["DIČ", "CZ23456789"],
            ["Číslo faktury", "2026318"],
            ["Vystaveno", "11. 9. 2026"],
            ["Splatnost", "25. 9. 2026"],
            ["Účet", "2222222222/0000"],
            ["Celkem", "30 976,00 Kč"],
          ],
        },
        {
          id: "vat",
          title: "Faktura s chybou v DPH",
          hint: "součet nesedí",
          file: "faktura_2026207.pdf",
          steps: ["Načítám PDF", "Čtu dodavatele, IČO a DIČ", "Čtu položky a sazby DPH", "Kontroluji součty a DPH"],
          checkFrom: 3,
          outcome: "warning",
          flagged: "Celkem",
          itemsSum: "10 769,00 Kč",
          fields: [
            ["Dodavatel", "Dodavatel E s.r.o."],
            ["IČO", "34567890"],
            ["DIČ", "CZ34567890"],
            ["Číslo faktury", "2026207"],
            ["Vystaveno", "12. 9. 2026"],
            ["Splatnost", "26. 9. 2026"],
            ["Účet", "3333333333/0000"],
            ["Celkem", "10 796,00 Kč"],
          ],
        },
      ],
      live: {
        processing: (title: string) => `Zpracovávám: ${title}.`,
        done: "Hotovo. ISDOC je připravený k importu.",
        attachment: "Hotovo. Data převzata z přílohy ISDOC.",
        warning: "Upozornění: součet položek nesedí s celkovou částkou. Zkontrolujte před importem.",
      },
    },
  },

  custom: {
    title: "Aplikace postavená přesně podle *vašich potřeb*",
    lead: "Žádný krabicový program, kterému byste se museli přizpůsobit. Aplikaci postavíme jen pro vaši kancelář a postaráme se o všechno, od prvního rozhovoru po spuštění.",
    stepsLabel: "Jak spolu postupujeme",
    stepsTitle: "Vy nic řešit nemusíte. O všechno se postaráme my.",
    stepOwner: "děláme my",
    steps: [
      { title: "Přijít", text: "Přijdeme za vámi a projdeme, jak k vám faktury chodí a v čem účtujete." },
      { title: "Pochopit", text: "Sepíšeme vaše zvyklosti: střediska, předkontace, číselné řady i výjimky." },
      { title: "Postavit", text: "Aplikaci postavíme jen pro vás a vyzkoušíme ji na vašich skutečných fakturách." },
      { title: "Spustit", text: "Zaškolíme vás a aplikaci spustíme. Vy už jen kontrolujete a importujete." },
    ],
    split: {
      you: { label: "Od vás", text: "Jeden rozhovor a pár skutečných faktur na zkoušku." },
      us: { label: "Od nás", text: "Všechno ostatní." },
    },
    counterLabel: (current: number, total: number) => `Bod ${current} z ${total}`,
    items: [
      {
        key: "program",
        title: "Výstup přesně pro váš program",
        text: "Export odpovídá tomu, co váš účetní program umí naimportovat. Nic nepřevádíte ručně.",
        demo: {
          label: "Účetní program",
          exportLabel: "Export",
        },
      },
      {
        key: "mapping",
        title: "Pole podle vašich zvyklostí",
        text: "Střediska, předkontace a číselné řady nastavíme tak, jak je používáte vy. Ne tak, jak si je vymyslel někdo jiný.",
        demo: {
          label: "Nastavení pro",
          offices: [
            {
              name: "Kancelář A",
              rows: [
                { field: "Středisko", value: "200 Praha" },
                { field: "Předkontace", value: "Nákup materiálu" },
                { field: "Číselná řada", value: "FP-2026-" },
              ],
            },
            {
              name: "Kancelář B",
              rows: [
                { field: "Středisko", value: "10 Brno" },
                { field: "Předkontace", value: "Služby" },
                { field: "Číselná řada", value: "PF26" },
              ],
            },
          ],
        },
      },
      {
        key: "formats",
        title: "Formáty, které vám opravdu chodí",
        text: "PDF, skeny i fotky z telefonu. Když faktura ISDOC už obsahuje, aplikace ho jen vytáhne.",
        demo: {
          label: "Co přišlo",
          formats: [
            { name: "PDF", result: "vytěží údaje" },
            { name: "Sken", result: "vytěží údaje" },
            { name: "Fotka", result: "vytěží údaje" },
            { name: "PDF s ISDOC", result: "jen převezme přílohu" },
          ],
        },
      },
      {
        key: "access",
        title: "Přístup jen pro vaše lidi",
        text: "Aplikace je jen vaše. Přihlásí se do ní jen lidé z vaší firmy. U kanceláře lze přístup rozdělit podle klientů.",
        demo: {
          label: "Kdo se přihlašuje",
          insider: { who: "Kolegyně z kanceláře", result: "Přihlášena" },
          outsider: { who: "Někdo zvenku", result: "Přístup odepřen" },
        },
      },
      {
        key: "fee",
        title: "Žádný poplatek za doklad",
        text: "Aplikace je vaše. Ať zpracujete pět set faktur, nebo pět tisíc, za doklad neplatíte.",
        demo: {
          invoices: "Faktur tento měsíc",
          add: "Přidat 100 faktur",
          reset: "Začít znovu",
          fee: "Poplatek za doklady",
        },
      },
    ],
    data: dataPromise ? { key: "data", title: dataPromise.title, text: dataPromise.text } : null,
  },

  // Konkrétní situace místo kategorií. Vpravo stav, jaký ukáže aplikace, a jen
  // tvrzení, která stránka říká i jinde (vytěžení, součty a DPH, duplicity, hledání).
  // Bez čísel: časy a koruny ukazuje jen kalkulačka. Soubory a dodavatelé jsou ukázkové.
  // Tvary názvu („s Prvotkou“) jsou psané ručně, `site.name` se neskloňuje.
  benefits: {
    title: "Pět faktur z obyčejného *měsíce*",
    lead: "Žádná procenta ani velké sliby. Jen to, co se stane s fakturami, které vám chodí už dnes.",
    columns: { label: "Co přijde", manual: "Dnes, ručně", app: "S Prvotkou" },
    manualShort: "Dnes",
    rows: [
      {
        label: "Faktura v PDF",
        file: "faktura_2026045.pdf",
        manual:
          "Otevřete ji vedle účetního programu a opisujete: dodavatel, IČO, DIČ, číslo, data, základ, DPH, celkem.",
        app: {
          status: "vyplněno, ke kontrole",
          tone: "ok",
          text: "Pole jsou vyplněná. Projdete je očima, potvrdíte a ISDOC naimportujete.",
        },
      },
      {
        label: "Fotka z mobilu",
        file: "IMG_4471.jpg",
        manual: "Zvětšujete rozmazané číslice a odhadujete, jestli je to osmička, nebo trojka.",
        app: {
          status: "vyčteno",
          tone: "ok",
          text: "Fotka i sken se vytěží stejně jako PDF. Originál máte při kontrole hned vedle údajů.",
        },
      },
      {
        label: "Dvě sazby DPH",
        file: "faktura_0425.pdf",
        manual: "Základ a daň sčítáte pro každou sazbu zvlášť. Přehozené číslice se najdou až při kontrole.",
        app: {
          status: "součty nesedí, ke kontrole",
          tone: "warn",
          text: "Součty a DPH přepočítá sama. Když nesedí, fakturu označí a vy víte, kam se podívat.",
        },
      },
      {
        label: "Stejná faktura dvakrát",
        file: "e-mail i pošta, č. 2026045",
        manual: "Na dvojí zaúčtování se často přijde, až když nesedí saldo dodavatele.",
        app: {
          status: "duplicita, mimo export",
          tone: "warn",
          text: "Druhou kopii pozná a do exportu ji nepustí.",
        },
      },
      {
        label: "Klient chce fakturu z března",
        file: "hledám: Dodavatel A, březen",
        manual: "Prohledáváte e-maily, přílohy a sdílený disk. Podle toho, kdo ji kam uložil.",
        app: {
          status: "nalezeno",
          tone: "ok",
          text: "Najdete ji podle dodavatele, čísla nebo data. Originál, vytěžené údaje i ISDOC leží u sebe.",
        },
      },
    ],
    // Jen při `site.showPrice`.
    costRow: {
      label: "Cena",
      file: "",
      manual: "Hodiny práce každý měsíc.",
      app: { status: priceLine, tone: "ok", text: `K tomu ${feeLine}.` },
    },
    footnote: {
      before: "Kolik hodin a korun to dělá právě u vás, ukazuje ",
      link: "kalkulačka",
      after: ". Čas na kontrolu s Prvotkou zatím měříme. Názvy souborů a dodavatelů jsou ukázkové.",
    },
  },

  calculator: {
    title: "Kolik vás stojí jedna přepsaná faktura",
    lead: "Zadejte, kolik faktur měsíčně zpracujete a kolik platíte účetní. Spočítám vám, kolik stojí minuta její práce, kolik z toho padne na přepisování a za jak dlouho se vám Prvotka vrátí. Počítá se jen ve vašem prohlížeči, nic se neodesílá.",
    inputs: {
      invoicesPerMonth: { label: "Kolik faktur měsíčně zpracujete?", unit: "faktur" },
      grossSalary: { label: "Hrubá mzda účetní", unit: "Kč" },
      minutesSaved: { label: "Ušetřené minuty na jedné faktuře", unit: "min", badge: "opatrný odhad" },
    },
    presetsLabel: "Rychlá volba počtu faktur",
    assumptions: "Vaše čísla",
    derivation: {
      title: "Jak počítám",
      salary: "Hrubá mzda",
      employer: "Náklad s odvody",
      hourly: "Hodina práce",
      minute: "Minuta práce",
      perInvoice: "Ušetříte na faktuře",
      // Čtečka obrazovky: operace slovy.
      times: "krát",
      divided: "děleno",
    },
    problem: {
      label: "Přepisování faktur vás dnes stojí",
      perYear: "ročně",
      // Skloňování: 1 den, 2–4 dny, desetinné číslo „dne“, jinak „dní“.
      detail: (hours: string, days: string, dayCount: number, fte: string) => {
        const word = !Number.isInteger(dayCount)
          ? "pracovního dne"
          : dayCount === 1
            ? "pracovní den"
            : dayCount >= 2 && dayCount <= 4
              ? "pracovní dny"
              : "pracovních dní";
        return `${hours} hodin ročně, tedy ${days} ${word}. Na přepisování padne ${fte} úvazku jedné účetní.`;
      },
    },
    ledger: {
      title: "Každý měsíc",
      saved: "Ušetřená práce",
      fee: "Správa Prvotky",
      net: "Zůstane vám",
    },
    price: {
      label: "Cena",
      prefix: "od",
      note: "jednorázově, nejsem plátce DPH",
    },
    payback: {
      label: "Vrátí se za",
      note: "pak už jen šetříte",
      none: "nevrátí se",
      noneNote: (invoices: string) => `Úspora nepokryje ani správu. Tu pokryje zhruba od ${invoices} faktur měsíčně.`,
      // Desetinné číslo „měsíce“, 1 měsíc, 2–4 měsíce, jinak „měsíců“.
      months: (value: string, count: number) =>
        `${value}\u00a0${!Number.isInteger(count) ? "měsíce" : count === 1 ? "měsíc" : count >= 2 && count <= 4 ? "měsíce" : "měsíců"}`,
      days: (count: number) =>
        `${count}\u00a0${count === 1 ? "den" : count >= 2 && count <= 4 ? "dny" : "dní"}`,
    },
    horizon: {
      label: (months: number) => `Za ${months / 12} roky vám zůstane`,
      note: "po odečtení ceny i správy",
    },
    chart: {
      title: "Kdy se vám Prvotka vrátí",
      after: (months: number) => (months === 0 ? "Den nasazení" : `Po ${months} ${months === 1 ? "měsíci" : "měsících"}`),
      balance: "Čistý výsledek",
      paid: "vráceno",
      start: "cena",
      legendInvest: "Splácíte cenu",
      legendProfit: "Čistý zisk",
      axisMonths: "měsíce",
      axisUnit: "Kč",
      hint: "Posuňte se v grafu myší, prstem nebo šipkami.",
      sliderLabel: "Měsíc v grafu",
      valueText: (months: number, balance: string) =>
        `${months === 0 ? "Den nasazení" : `Po ${months} ${months === 1 ? "měsíci" : "měsících"}`}: čistý výsledek ${balance}.`,
      description: (months: number, price: string, net: string, end: string) =>
        `Graf čistého výsledku za ${months} měsíců. Začíná na minus ${price}, každý měsíc přibude ${net} a na konci je výsledek ${end}.`,
    },
    cta: "Chcete čísla projít na svých fakturách?",
    next: {
      question: "Jak k té úspoře přijdete?",
      link: "Ukážu vám to na jedné faktuře",
    },
    footnotes: [
      "Náklad zaměstnavatele je hrubá mzda plus odvody 33,8 % (sociální 24,8 %, zdravotní 9 %). Produktivních hodin má účetní v měsíci zhruba 140, zbytek padne na dovolenou, porady a telefony.",
      "Ruční přepis faktury trvá podle nabídky, kterou jsem připravil pro účetní kancelář, 3 až 7 minut. Se 2 ušetřenými minutami počítám záměrně opatrně, protože výstup z Prvotky pořád kontrolujete. Skutečný čas změříme na vašich fakturách.",
      `Počítám se základní cenou ${new Intl.NumberFormat("cs-CZ").format(site.price)} Kč a správou ${new Intl.NumberFormat("cs-CZ").format(site.monthlyFee ?? 0)} Kč měsíčně. Nejsem plátce DPH, DPH se nepřičítá. Jde o modelový výpočet, ne o garanci.`,
    ],
  },

  caseStudy: {
    title: "Případová studie",
    before: "Výchozí stav",
    after: "Po zavedení",
    result: "Výsledek",
  },

  about: {
    title: "Skoro všude jsem slyšel to samé. Tak to řeším.",
    role: "CEO",
    story: [
      "Jsem mladý podnikatel a baví mě řešit problémy. Při hledání zakázek jsem volal hodně účetním kancelářím a viděl jsem, co se v českém účetnictví opravdu děje. Faktury chodí v PDF, naskenované nebo vyfocené mobilem a někdo je musí ručně přepsat do účetního programu.",
      "Jsou to hodiny práce, kterou nikdo nechce dělat, a chyba se v ní schová snadno. Rozhodl jsem se to vyřešit. Každá kancelář dostane aplikaci postavenou pro sebe a s jedním cílem: ušetřit jí čas a peníze.",
    ],
    team: teamLine,
    photoAlt: "Ilustrovaný portrét: Kryštof Sobotka, CEO",
    video: {
      play: "Přehrát video (2:00)",
      duration: "2:00",
    },
  },

  faq: {
    title: "Časté dotazy",
    lead: "Odpovídám na rovinu, i na nepohodlné otázky. Kde odpověď ještě nemám, otázku sem nedávám.",
    more: "Nenašli jste svou otázku?",
    items: [
      {
        q: "Co je ISDOC a proč ho potřebuji?",
        a: "ISDOC je český formát elektronické faktury. Účetní programy jako POHODA ho umí naimportovat, takže údaje z faktury nemusí nikdo přepisovat ručně.",
        published: true,
      },
      {
        q: "Funguje to i se skeny a fotkami?",
        a: "Ano. Kromě PDF aplikace zpracuje i obrázky a skeny.",
        published: true,
      },
      {
        q: "Co když faktura ISDOC už obsahuje?",
        a: "Aplikace ho jen vytáhne a znovu nevytěžuje.",
        published: true,
      },
      {
        q: "Co když aplikace údaj přečte špatně?",
        a: "Před exportem kontroluje součty a DPH a upozorní na podezřelé hodnoty. Údaje jde opravit. Výstup ale vždycky kontrolujete vy a odpovědnost za účetní údaje zůstává u vás.",
        published: true,
      },
      {
        q: "Kam odchází data mých klientů?",
        a: dataPromise?.faq ?? "[PODLE dataStaysOnPremise]",
        published: dataPromise !== null,
      },
      {
        q: "Které účetní programy podporujete?",
        a: `Výstup nastavujeme pro ${programs}. Import do vašeho programu před předáním vyzkoušíme na vašich reálných fakturách.`,
        published: true,
      },
      {
        q: "Kolik to stojí?",
        a: site.showPrice
          ? `Cena začíná na ${new Intl.NumberFormat("cs-CZ").format(site.price)} Kč jednorázově, k tomu ${feeLine}. Nejsem plátce DPH, DPH se nepřičítá. Žádný poplatek za doklad. Přesnou cenu uvidíte v nabídce po prvním hovoru.`
          : "Cenu řeknu na rovinu v prvním hovoru.",
        published: true,
      },
      {
        q: "Jak dlouho trvá nasazení?",
        a: "[DOPLNIT]",
        published: false,
      },
      {
        q: "Co je v ceně?",
        a: "Nasazení na server, test na vašich reálných fakturách a zaškolení.",
        published: true,
      },
      {
        q: "Co když nás to omezí? Můžeme skončit?",
        a: "Ano. Správu můžete vypovědět s tříměsíční výpovědní dobou. Aplikaci vám pak předám k nasazení na váš hosting a vrátím vám data. Licence k aplikaci je časově neomezená.",
        published: false,
      },
    ],
  },

  contact: {
    title: "Postavím aplikaci přesně pro vaši kancelář",
    lead: "Na hovoru vám ukážu demo program a projdeme spolu, jak by fungoval u vás. Potom si ho můžete zdarma vyzkoušet sami. Podle toho se rozhodnete, a když ano, postavím aplikaci jen pro vaši kancelář.",
    detailsTitle: "Kontakt",
    role: "CEO",
    emailLabel: "E-mail",
    phoneLabel: "Telefon",
    icoLabel: "IČO",
    photoAlt: "Ilustrovaný portrét: Kryštof Sobotka",
    expect: {
      title: "Co můžete čekat",
      responseTime: (value: string) => `Odpovím do ${value}.`,
      introCall: (value: string) => `Hovor trvá ${value} a probíhá přes Google Meet.`,
      demo: "Na hovoru uvidíte demo program na vlastní oči. Potom vám dám přístup a vyzkoušíte si ho sami, zdarma.",
      honest: "Hovor vás k ničemu nezavazuje. Pokud vám aplikace nepomůže, řeknu vám to na rovinu.",
    },
    tabs: {
      label: "Způsob kontaktu",
      booking: "Rezervovat hovor",
      message: "Napsat zprávu",
    },
    booking: {
      title: "Vyberte termín hovoru",
      meta: ["60 minut", "Google Meet", "zdarma"],
      weekdays: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
      calendarLabel: "Dny s volným termínem",
      freeCount: (count: number) => (count === 1 ? "1 volný čas" : count < 5 ? `${count} volné časy` : `${count} volných časů`),
      noFree: "bez volného času",
      loading: "Načítám volné termíny…",
      loadError: "Volné termíny se teď nepodařilo načíst.",
      retry: "Zkusit znovu",
      orMessage: "Nebo mi napište zprávu",
      empty: "V nejbližších čtyřech týdnech teď nemám volný termín. Napište mi zprávu a domluvíme se jinak.",
      pickDay: "Vyberte den s volným časem.",
      timesFor: (day: string) => `Volné časy: ${day}`,
      continue: "Pokračovat",
      change: "Změnit termín",
      chosen: "Vybraný termín",
      detailsTitle: "Vaše údaje",
      message: "Co chcete na hovoru probrat",
      messageHint: "Třeba kolik faktur měsíčně zpracujete a v jakém programu.",
      messageCounter: (count: number) => `${count} / 800 znaků`,
      privacyNotice: "Rezervací berete na vědomí,",
      submit: "Rezervovat hovor",
      sending: "Rezervuji…",
      success: {
        title: "Hotovo, hovor je zarezervovaný.",
        meetLabel: "Připojit se přes Google Meet",
        meetPending: "Odkaz na Google Meet vám pošlu e-mailem nejpozději den před hovorem.",
        emailSent: (email: string) => `Potvrzení s pozvánkou do kalendáře jsem poslal na ${email}.`,
        emailFailed: "Potvrzení e-mailem se nepodařilo odeslat, termín ale platí. Uložte si ho prosím.",
        prepare: "Pokud můžete, mějte po ruce pár faktur, které běžně zpracováváte. Projdeme spolu, jak by to fungovalo u vás.",
      },
      errors: {
        slotTaken: "Tenhle čas si mezitím někdo zarezervoval. Vyberte prosím jiný.",
        alreadyBooked: "Na tento e-mail už máte hovor zarezervovaný. Pokud ho potřebujete změnit, napište mi na",
      },
      email: {
        subject: (when: string) => `Hovor s Kryštofem: ${when}`,
        greeting: (name: string) => `Dobrý den, ${name},`,
        intro: "děkuji za rezervaci. Těším se na hovor.",
        when: "Kdy",
        where: "Kde",
        meet: "Google Meet",
        meetPending: "odkaz na Google Meet pošlu nejpozději den předem",
        agenda: "Na hovoru vám ukážu demo program a projdeme, jak by fungoval u vás. Pokud můžete, mějte po ruce pár faktur, které běžně zpracováváte. Po hovoru vám dám přístup a demo si vyzkoušíte sami, zdarma.",
        change: "Kdyby vám termín přestal vyhovovat, stačí odpovědět na tento e-mail.",
        signature: "Kryštof Sobotka",
        icsSummary: "Hovor s Kryštofem Sobotkou (Prvotka)",
        icsDescription: "Ukázka demo programu Prvotka a rozbor, jak by fungoval ve vaší kanceláři.",
      },
    },
    form: {
      title: "Poptávka hovoru",
      loading: "Načítám formulář…",
      noscript: "Formulář potřebuje zapnutý JavaScript. Napište mi prosím přímo na e-mail:",
      progress: (filled: number, total: number) => `Vyplněno ${filled}/${total}`,
      required: "povinné",
      optional: "nepovinné",
      name: "Jméno a příjmení",
      company: "Firma nebo kancelář",
      email: "E-mail",
      phone: "Telefon",
      invoiceVolume: "Kolik faktur měsíčně zpracujete?",
      program: "Jaký účetní program používáte?",
      programOther: "Název programu",
      message: "Zpráva",
      messageHint: "Třeba s čím teď nejvíc bojujete.",
      messageCounter: (count: number) => `${count} / 2 000 znaků`,
      privacyNotice: "Odesláním formuláře berete na vědomí,",
      privacyLink: "jak zpracovávám osobní údaje",
      honeypot: "Toto pole nevyplňujte",
      submit: "Odeslat poptávku",
      sending: "Odesílám…",
      success: {
        title: "Děkuji, poptávka dorazila.",
        text: "Ozvu se vám e-mailem nebo telefonem a domluvíme termín hovoru.",
        again: "Poslat další poptávku",
      },
      errors: {
        title: "Odeslání se nepovedlo.",
        invalid: "Některé údaje nejsou v pořádku. Opravte prosím zvýrazněná pole.",
        tooFast: "Formulář jste odeslali hodně rychle. Počkejte prosím pár sekund a zkuste to znovu.",
        server: "Na mé straně se něco pokazilo. Zkuste to prosím znovu, nebo mi napište přímo na",
      },
    },
  },

  footer: {
    tagline: "Aplikace na míru, která převádí faktury z PDF, skenů a fotek do ISDOC pro účetní program.",
    sectionsTitle: "Na stránce",
    legalTitle: "Právní informace",
    privacy: "Ochrana osobních údajů",
    terms: "Obchodní podmínky",
    vat: "nejsem plátce DPH",
    icoPrefix: "IČO",
    madeByPrefix: "Vyrobil",
    madeByName: "VIZEON",
    madeByUrl: "https://vizeon.cz",
  },

  legal: {
    placeholder: "Text doplní zadavatel.",
    back: "Zpět na úvod",
    operator: `Provozovatel: ${site.ceo}, fyzická osoba podnikající (OSVČ), IČO ${site.ico}. Nejsem plátce DPH.`,
    privacy: {
      title: "Ochrana osobních údajů",
      description: "Informace o zpracování osobních údajů z kontaktního formuláře.",
      updated: "Poslední úprava 7. 12. 2026",
      basis: "Podle nařízení EU 2016/679 (GDPR) a zákona č. 110/2019 Sb., o zpracování osobních údajů.",
      intro:
        "Když mi napíšete přes kontaktní formulář, dostanu od vás pár osobních údajů. Tady je přehledně, co s nimi dělám, jak dlouho je mám a jaká máte práva.",
      // Blok: řetězec = odstavec, pole = odrážkový seznam.
      sections: [
        {
          heading: "Kdo údaje zpracovává",
          blocks: [
            "Správcem osobních údajů jsem já, fyzická osoba podnikající:",
            [`${site.ceo}, IČO ${site.ico}`, `E-mail: ${site.email}`, `Telefon: ${site.phone}`],
            `Web a aplikaci ${site.name} provozuji pod svým jménem.`,
          ],
        },
        {
          heading: "Jaké údaje zpracovávám",
          blocks: [
            "Z kontaktního formuláře a z rezervace hovoru dostávám jen to, co sami vyplníte:",
            [
              "jméno a příjmení,",
              "název firmy nebo kanceláře,",
              "e-mail a telefon,",
              "přibližný počet faktur za měsíc a účetní program, který používáte,",
              "u rezervace termín hovoru,",
              "text zprávy, pokud ji napíšete.",
            ],
            "Povinné jsou všechny údaje kromě zprávy. V rezervaci hovoru se počet faktur a program nevyplňují. Poskytnout mi je nemusíte, bez nich vám ale na poptávku nemůžu odpovědět.",
            "Hosting webu u každého požadavku zaznamenává technické údaje, například IP adresu a čas. Slouží k provozu webu a k jeho ochraně před zneužitím.",
            "Nesbírám citlivé údaje ve smyslu čl. 9 GDPR. Neprovádím automatizované rozhodování ani profilování.",
          ],
        },
        {
          heading: "Proč je zpracovávám",
          blocks: [
            [
              "abych odpověděl na vaši poptávku a domluvil s vámi hovor,",
              "abych s vámi jednal o případné zakázce a připravil nabídku,",
              "abych plnil smlouvu, pokud ji spolu uzavřeme,",
              "abych splnil povinnosti, které mi ukládají daňové předpisy, například uchovávání faktur.",
            ],
            "Údaje nepoužívám k marketingu a nikomu je neprodávám.",
          ],
        },
        {
          heading: "Na jakém právním základě",
          blocks: [
            [
              "Čl. 6 odst. 1 písm. b) GDPR: jednání o smlouvě na vaši žádost a její plnění.",
              "Čl. 6 odst. 1 písm. c) GDPR: plnění mých zákonných povinností, hlavně uchovávání daňových dokladů.",
              "Čl. 6 odst. 1 písm. f) GDPR: můj oprávněný zájem na evidenci obchodní komunikace pro případ sporu a na ochraně webu před zneužitím.",
            ],
          ],
        },
        {
          heading: "Jak dlouho je uchovávám",
          blocks: [
            [
              "Když spolupráce nevznikne, nejdéle 6 měsíců od přijetí poptávky.",
              "Když spolupráci uzavřeme, po dobu jejího trvání a potom ještě 3 roky kvůli obecné promlčecí lhůtě podle § 629 občanského zákoníku.",
              "Faktury a další daňové doklady po dobu, kterou ukládají daňové předpisy.",
            ],
            "Zpráva z formuláře mi přijde e-mailem a dál s ní pracuji ve své e-mailové schránce. Rezervace hovoru se uloží do mého systému pro správu zakázek a do mého Google Kalendáře, kde k ní vznikne odkaz na Google Meet. Potvrzení rezervace vám pošlu e-mailem.",
          ],
        },
        {
          heading: "Kdo se k údajům dostane",
          blocks: [
            "Údaje nepředávám nikomu dalšímu. Pracují s nimi jen poskytovatelé služeb, přes které web a e-mail běží. Jsou v roli zpracovatelů:",
            [
              "Vercel: hosting webu,",
              "Resend: doručení zprávy z formuláře do mé schránky a potvrzení rezervace vám,",
              "Neon: databáze mého systému pro správu zakázek, kam se ukládají rezervace hovorů,",
              "Google: Kalendář a Google Meet pro rezervovaný hovor,",
              "poskytovatel mé e-mailové schránky: uložení pošty.",
            ],
            "Vercel, Resend, Neon a Google jsou společnosti z USA, údaje se proto mohou dostat i mimo EU. Předání je zajištěné standardními smluvními doložkami schválenými Evropskou komisí.",
          ],
        },
        {
          heading: "Jaká máte práva",
          blocks: [
            [
              "Právo na přístup (čl. 15): zeptat se, jestli vaše údaje zpracovávám, a dostat jejich kopii.",
              "Právo na opravu (čl. 16): nechat opravit nepřesné nebo doplnit neúplné údaje.",
              "Právo na výmaz (čl. 17): požádat o smazání údajů za podmínek, které stanoví GDPR.",
              "Právo na omezení zpracování (čl. 18): požádat, abych údaje dočasně jen uchovával a dál s nimi nepracoval.",
              "Právo na přenositelnost (čl. 20): dostat údaje ve strojově čitelném formátu.",
              "Právo vznést námitku (čl. 21) proti zpracování na základě oprávněného zájmu.",
              "Právo podat stížnost u Úřadu pro ochranu osobních údajů, Pplk. Sochora 27, 170 00 Praha 7, www.uoou.cz.",
            ],
          ],
        },
        {
          heading: "Jak práva uplatnit",
          blocks: [
            `Stačí napsat na ${site.email}. Odpovím bez zbytečného odkladu, nejpozději do jednoho měsíce. Ve výjimečných případech lze lhůtu prodloužit o další dva měsíce. O prodloužení vám dám vědět.`,
          ],
        },
        {
          heading: "Cookies a analytika",
          blocks: [
            "Web nepoužívá cookies, analytiku ani měřicí kódy třetích stran. Proto tu nenajdete ani cookie lištu.",
          ],
        },
        {
          heading: "Změny této stránky",
          blocks: [
            "Když se způsob zpracování změní, upravím tuto stránku a datum poslední úpravy nahoře. Platí vždy verze zveřejněná zde.",
          ],
        },
      ],
    },
    terms: {
      title: "Obchodní podmínky",
      description: "Obchodní podmínky pro dodání aplikace na míru.",
      updated: "Platné od 5. 10. 2026",
      basis: "Podle zákona č. 89/2012 Sb., občanský zákoník. Pro smlouvy mezi podnikateli.",
      intro:
        "Tyto podmínky upravují, jak spolu spolupracujeme od nabídky přes dodání aplikace až po její správu. Co je v nich napsané, platí, pokud si v nabídce nebo ve smlouvě nedomluvíme něco jiného.",
      // Blok: řetězec = odstavec, pole = odrážkový seznam.
      sections: [
        {
          heading: "Kdo je poskytovatel",
          blocks: [
            "Poskytovatelem jsem já, fyzická osoba podnikající:",
            [
              `${site.ceo}, IČO ${site.ico}, nejsem plátce DPH`,
              `E-mail: ${site.email}`,
              `Telefon: ${site.phone}`,
              `Web: ${site.domain}`,
            ],
            `${site.name} je název produktu, ne samostatná firma. Smluvní stranou jsem vždy já.`,
          ],
        },
        {
          heading: "Pro koho podmínky platí",
          blocks: [
            "Klientem je podnikatel, typicky účetní kancelář nebo firma s vlastní účtárnou. Se spotřebiteli smlouvy neuzavírám.",
            "Individuální dohoda v nabídce nebo ve smlouvě má před těmito podmínkami přednost.",
          ],
        },
        {
          heading: "Co dodávám",
          blocks: [
            "Aplikaci na míru, která z faktur v PDF, skenech a fotkách vyčte údaje, zkontroluje součty a DPH a připraví soubor ISDOC nebo ISDOCX pro import do účetního programu. Součástí dodávky je nasazení na server, test na reálných fakturách klienta a zaškolení.",
            "Import do účetního programu provádí klient. Aplikace sama do účetnictví nic nezapisuje.",
            "Přesný rozsah, podporovaný účetní program a cena jsou vždy v nabídce pro konkrétního klienta. Pokud aplikace k vytěžování údajů používá službu třetí strany, nabídka ji uvádí včetně toho, kdo hradí její poplatky.",
          ],
        },
        {
          heading: "Jak vzniká smlouva",
          blocks: [
            [
              "Klient se ozve přes kontaktní formulář nebo e-mailem a domluvíme si hovor.",
              "Připravím nabídku a pošlu ji e-mailem.",
              "Smlouva vzniká, když klient nabídku potvrdí e-mailem.",
            ],
            "Nabídka odkazuje na tyto podmínky. Potvrzením nabídky s nimi klient souhlasí.",
            "Nabídka platí 14 dní od odeslání, pokud v ní není uvedeno jinak. Práce začínám po připsání zálohy podle oddílu 5 a od toho dne běží i termín dodání.",
          ],
        },
        {
          heading: "Cena a platba",
          blocks: [
            "Nejsem plátce DPH, k ceně se proto DPH nepřipočítává. Cena je splatná ve dvou částech:",
            [
              "záloha 40 % ceny před zahájením prací na základě zálohové faktury. Pracovat začínám po připsání zálohy na účet,",
              "doplatek 60 % ceny po předání aplikace na základě konečné faktury se splatností 14 dní.",
            ],
            "Platí se bankovním převodem, platební údaje jsou na faktuře.",
            "Když je klient s platbou v prodlení, můžu do úplného zaplacení pozastavit práce i správu.",
          ],
        },
        {
          heading: "Termíny a součinnost",
          blocks: [
            "Závazný termín dodání je v nabídce nebo v e-mailové dohodě.",
            "Aplikaci stavím na fakturách a účetním programu klienta. Klient proto poskytne vzorové faktury, informace o tom, jak importuje doklady, a zpětnou vazbu během testu. Po dobu, kdy na podklady čekám, se termín dodání posouvá. Na čekání upozorním e-mailem.",
          ],
        },
        {
          heading: "Předání a kontrola výstupů",
          blocks: [
            "Aplikace je předaná, když na reálných fakturách klienta vytvoří soubor, který jde naimportovat do jeho účetního programu.",
            "Vytěžování údajů z PDF, skenů a fotek nikdy není bezchybné a výsledek závisí i na čitelnosti dokladu. Aplikace kontroluje součty a DPH a upozorní na podezřelé hodnoty. Výstup ale před importem vždy kontroluje klient a odpovědnost za správnost údajů v účetnictví nese klient.",
          ],
        },
        {
          heading: "Odpovědnost za škodu",
          blocks: [
            "Neodpovídám za škodu, která vznikne z údajů, jež klient před importem nezkontroloval, ani za škodu způsobenou výpadkem nebo změnou účetního programu, hostingu nebo jiné služby třetí strany.",
            "Celková náhrada škody je omezená cenou zakázky. Omezení neplatí pro újmu způsobenou úmyslně nebo z hrubé nedbalosti.",
          ],
        },
        {
          heading: "Licence a zdrojový kód",
          blocks: [
            "Aplikace je autorské dílo podle zákona č. 121/2000 Sb.",
            [
              "Po úplném zaplacení ceny dostane klient nevýhradní a časově neomezenou licenci k užívání aplikace pro vlastní potřebu v rozsahu podle nabídky.",
              "Zdrojový kód zůstává můj, pokud se písemně nedohodneme na jeho převodu.",
              "Licenci nelze bez mého písemného souhlasu postoupit třetí osobě.",
              "Jméno klienta ani spolupráci s ním bez jeho písemného souhlasu nezveřejňuji.",
            ],
          ],
        },
        {
          heading: "Záruka a reklamace",
          blocks: [
            "Na chyby aplikace, které vzniknou na mé straně, dávám záruku 14 dní od předání. Záruční opravy jsou zdarma.",
            "Záruka se nevztahuje na chyby způsobené úpravou aplikace klientem nebo třetí stranou, aktualizací účetního programu, změnou formátu ISDOC, změnou hostingu nebo služby třetí strany ani na nečitelné doklady.",
            `Reklamaci pošlete na ${site.email} s popisem chyby, ideálně i s fakturou, na které se objevila. Vyřídím ji do 30 pracovních dní od přijetí.`,
          ],
        },
        {
          heading: "Provoz a správa",
          blocks: [
            "Kde aplikace poběží, je v nabídce. Možnosti jsou dvě:",
            [
              "Na hostingu klienta: aplikaci nasadím na server nebo hosting klienta a předám ji. Za provoz a dostupnost pak odpovídá klient. Zásahy na jeho žádost účtuji podle hodinové sazby uvedené v nabídce.",
              "U mě se správou: aplikace běží na hostingu, který zajišťuji já, a klient platí měsíční správu podle nabídky. Hlídám provoz a zasáhnu při výpadku nebo chybě. Nové funkce a úpravy nad rámec dohody se účtují zvlášť.",
            ],
            "Správa se sjednává na dobu neurčitou. Klient i já ji můžeme vypovědět e-mailem. Výpovědní doba je 3 měsíce a začíná prvním dnem měsíce po doručení výpovědi.",
            "Po skončení správy na žádost klienta předám aplikaci k nasazení na jeho hosting (zásah podle hodinové sazby z nabídky) a vrátím mu jeho data. Do 30 dní od skončení správy všechna data klienta ze svého hostingu smažu.",
          ],
        },
        {
          heading: "Osobní údaje ve fakturách",
          blocks: [
            "Faktury klienta můžou obsahovat osobní údaje, například jména podnikajících fyzických osob. Pokud se k nim při dodání nebo správě aplikace dostanu, zpracovávám je pro klienta jako zpracovatel a jen v rozsahu nutném pro dodání a správu. Když účetní kancelář zpracovává faktury svých klientů, jsem v roli dalšího zpracovatele.",
            "Podmínky zpracování upravuje zpracovatelská smlouva podle čl. 28 GDPR, kterou uzavřeme spolu se smlouvou.",
            "O všem, co se z faktur a z účetnictví klienta dozvím, zachovávám mlčenlivost i po skončení spolupráce.",
          ],
        },
        {
          heading: "Odstoupení od smlouvy",
          blocks: [
            "Kterákoli strana může od smlouvy odstoupit písemně, stačí e-mail:",
            [
              "Klient před zahájením prací: zálohu vrátím v plné výši do 14 dní.",
              "Klient po zahájení prací: záloha se nevrací, hradí už odvedenou práci.",
              "Já: při závažném porušení povinností klientem, například při opakovaném neposkytnutí součinnosti nebo prodlení s platbou delším než 30 dní. Vyúčtuji pak poměrnou část ceny za odvedenou práci.",
            ],
          ],
        },
        {
          heading: "Řešení sporů",
          blocks: [
            "Případný spor chceme vyřešit nejdřív dohodou, přímým jednáním nebo mimosoudní mediací.",
            "Když se nedohodneme, rozhoduje obecný soud příslušný podle mého místa podnikání. Rozhodným právem je právo České republiky.",
          ],
        },
        {
          heading: "Závěrečná ustanovení",
          blocks: [
            "Podmínky můžu změnit. Změna platí od zveřejnění nové verze na tomto webu. Na smlouvy uzavřené dřív se vztahuje znění platné v době jejich uzavření.",
            "Písemnou formou se v těchto podmínkách rozumí i e-mail.",
            "Když je některé ustanovení neplatné nebo nevymahatelné, ostatní ustanovení platí dál.",
          ],
        },
      ],
    },
  },

  notFound: {
    code: "404",
    title: "Tahle stránka tu není",
    text: "Adresa možná obsahuje překlep, nebo stránka zmizela. Faktury i kontakt najdete na úvodní stránce.",
    back: "Zpět na úvod",
  },
} as const;

export const cs = deepTypo(raw);
export type Content = typeof cs;
