import type { Metadata } from "next";
import { DocsNav } from "@/components/about/DocsNav";
import { FaqAccordion } from "@/components/about/FaqAccordion";
import type { Dictionary } from "@/lib/i18n/en";
import { getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDict()).docs;
  return { title: t.metaTitle, description: t.metaDescription };
}

const sectionsOf = ({ docs }: Dictionary) => [
  { id: "what-is", label: docs.sections.whatIs },
  { id: "tokenization", label: docs.sections.tokenization },
  { id: "cashback", label: docs.sections.cashback },
  { id: "revenue", label: docs.sections.revenue },
  { id: "technology", label: docs.sections.technology },
  { id: "faq", label: docs.sections.faq },
];

export default async function DocsPage() {
  const dict = await getDict();
  return (
    <div className="bg-bg-base">
      <div className="border-b border-border px-6 py-16 text-center">
        <h1 className="font-display text-3xl text-text-primary sm:text-4xl">
          {dict.docs.heading}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-text-secondary sm:text-base">
          {dict.docs.subheading}
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12 lg:flex-row lg:items-start">
        <DocsNav sections={sectionsOf(dict)} />

        <div className="min-w-0 flex-1 space-y-16">
          <section id="what-is" className="scroll-mt-24">
            <h2 className="font-display text-xl text-text-primary sm:text-2xl">
              {dict.docs.sections.whatIs}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
              {dict.docs.whatIs}
            </p>
          </section>

          <section id="tokenization" className="scroll-mt-24">
            <h2 className="font-display text-xl text-text-primary sm:text-2xl">
              {dict.docs.sections.tokenization}
            </h2>
            <ol className="mt-4 flex max-w-2xl flex-col gap-3">
              {dict.docs.tokenizationSteps.map((step, index) => (
                <li key={step.title} className="flex gap-3 text-sm sm:text-base">
                  <span className="font-mono text-text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-text-secondary">
                    <span className="font-medium text-text-primary">
                      {step.title}.
                    </span>{" "}
                    {step.text}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section id="cashback" className="scroll-mt-24">
            <h2 className="font-display text-xl text-text-primary sm:text-2xl">
              {dict.docs.sections.cashback}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
              {dict.docs.cashback}
            </p>
          </section>

          <section id="revenue" className="scroll-mt-24">
            <h2 className="font-display text-xl text-text-primary sm:text-2xl">
              {dict.docs.sections.revenue}
            </h2>
            <ul className="mt-4 max-w-2xl space-y-2 text-sm text-text-secondary sm:text-base">
              {dict.docs.revenueItems.map((item) => (
                <li key={item.title}>
                  <span className="font-medium text-text-primary">{item.title}</span>{" "}
                  — {item.text}
                </li>
              ))}
            </ul>
          </section>

          <section id="technology" className="scroll-mt-24">
            <h2 className="font-display text-xl text-text-primary sm:text-2xl">
              {dict.docs.sections.technology}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
              {dict.docs.technology}
            </p>
            <p className="mt-3 max-w-2xl rounded-md border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-text-secondary">
              <span className="font-medium text-warning">
                {dict.docs.technologyNoteLabel}
              </span>{" "}
              {dict.docs.technologyNote}
            </p>
            {/* TODO: link the contract addresses on each network's explorer */}
          </section>

          <section id="faq" className="scroll-mt-24">
            <h2 className="font-display text-xl text-text-primary sm:text-2xl">
              {dict.docs.faqTitle}
            </h2>
            <div className="mt-6 max-w-2xl">
              <FaqAccordion />
            </div>
          </section>
        </div>
      </div>

      <div className="border-t border-border px-6 py-6">
        <p className="mx-auto max-w-6xl text-xs text-text-muted">{dict.common.disclaimer}</p>
      </div>
    </div>
  );
}
