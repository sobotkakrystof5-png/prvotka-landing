import { cs } from "@/content/cs";
import { Section, SectionTitle } from "@/components/layout/Section";
import { ContactLink } from "@/components/layout/ContactLink";
import { RichText } from "@/components/motifs/RichText";
import { SampleBadge } from "@/components/motifs/SampleBadge";
import { CustomShowcase, type ShowcaseItem } from "./CustomShowcase";
import { ProcessSteps } from "./ProcessSteps";
import { AccessDemo, FeeDemo, FormatsDemo, MappingDemo, ProgramDemo } from "./CustomDemos";

/**
 * (06) Postaveno pro vaši firmu. Individuální přístup: postup Přijít → Pochopit →
 * Postavit → Spustit (zvýrazněný pás přes celou šířku pod nadpisem, „Od vás /
 * Od nás“ pod ním) a pět bodů z briefu
 * („Proč na míru“), každý s malou živou ukázkou. Bod o datech se přidá
 * jen při rozhodnutém `site.dataStaysOnPremise`.
 */
const DEMOS: Record<string, React.ComponentType> = {
  program: ProgramDemo,
  mapping: MappingDemo,
  formats: FormatsDemo,
  access: AccessDemo,
  fee: FeeDemo,
};

export function Custom() {
  const { custom } = cs;

  const items: ShowcaseItem[] = custom.items.map((item) => {
    const Demo = DEMOS[item.key];
    return {
      key: item.key,
      // Klíč i tady: prvky v poli props putují ze serverové komponenty do klientské
      // a React je pak kontroluje jako položky seznamu.
      content: (
        <div key={item.key} className="flex flex-col gap-6">
          <div>
            <h3 className="type-h3">{item.title}</h3>
            <p className="mt-3 max-w-[48ch] text-ink-muted">
              <RichText text={item.text} />
            </p>
          </div>
          {Demo ? (
            <div className="relative max-w-[30rem] rounded-sm border border-rule bg-sheet p-4 shadow-paper sm:p-5">
              <SampleBadge className="absolute -top-2.5 right-3" />
              <Demo />
            </div>
          ) : null}
        </div>
      ),
    };
  });

  if (custom.data) {
    items.push({
      key: custom.data.key,
      content: (
        <div key={custom.data.key}>
          <h3 className="type-h3">{custom.data.title}</h3>
          <p className="mt-3 max-w-[52ch] text-ink-muted">
            <RichText text={custom.data.text} />
          </p>
        </div>
      ),
    });
  }

  return (
    <Section id="na-miru" spacing="pt-20 pb-24 lg:pt-32 lg:pb-32">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <SectionTitle id="na-miru" className="max-w-[15ch] lg:col-span-5">
          <RichText text={custom.title} />
        </SectionTitle>
        <p className="type-lead max-w-[46ch] lg:col-span-7">{custom.lead}</p>
      </div>

      {/* Postup spolupráce: samostatný pás přes celou šířku. Hlavní sdělení sekce:
          aplikaci staví a spouští tým, od kanceláře je potřeba jen rozhovor a pár faktur. */}
      <div className="mt-12 mb-16 overflow-hidden rounded-sm border border-rule border-t-[3px] border-t-accent bg-sheet shadow-paper lg:mt-14 lg:mb-20">
        <div className="p-6 sm:p-8 lg:p-10">
          <p className="type-label text-accent">{custom.stepsLabel}</p>
          <h3 className="type-h2 mt-3 max-w-[24ch] text-ink">{custom.stepsTitle}</h3>
          <ProcessSteps />
        </div>
        <dl className="grid border-t border-rule sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 px-6 py-5 sm:px-8 lg:flex-row lg:items-baseline lg:gap-4 lg:px-10 lg:py-6">
            <dt className="type-label shrink-0">{custom.split.you.label}</dt>
            <dd className="leading-snug text-ink">{custom.split.you.text}</dd>
          </div>
          <div className="flex flex-col gap-1.5 border-t border-rule bg-accent-soft/50 px-6 py-5 sm:border-t-0 sm:border-l sm:px-8 lg:flex-row lg:items-baseline lg:gap-4 lg:px-10 lg:py-6">
            <dt className="type-label shrink-0 text-accent">{custom.split.us.label}</dt>
            <dd className="font-heading text-[1.6rem] leading-tight text-accent-strong">{custom.split.us.text}</dd>
          </div>
        </dl>
      </div>

      <CustomShowcase
        intro={
          <ContactLink variant="outline" className="hidden lg:inline-flex">
            {cs.cta}
          </ContactLink>
        }
        items={items}
      />
      <ContactLink variant="outline" className="mt-4 lg:hidden">
        {cs.cta}
      </ContactLink>
    </Section>
  );
}
