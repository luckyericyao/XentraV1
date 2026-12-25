import { getCompanyTone } from "@/lib/company-tone";
import type { Company, SiteContent } from "@/lib/content";

type OperatingFlowProps = {
  companies: Company[];
  copy: SiteContent["model"];
  externalLinkLabel: string;
};

export function OperatingFlow({ companies, copy, externalLinkLabel }: OperatingFlowProps) {
  return (
    <div className="operating-examples mx-auto max-w-7xl">
      <div className="model-heading">
        <div>
          <p className="eyebrow mb-5 text-brass">{copy.eyebrow}</p>
          <h2 id="model-title" className="section-title">{copy.title}</h2>
        </div>
        <nav aria-label={copy.chooserLabel} className="model-links">
          {companies.map(({ slug, title }) => (
            <a key={slug} href={`#model-${slug}`}>{title}</a>
          ))}
        </nav>
      </div>
      {companies.map(({ slug, title, example }) => {
        const tone = getCompanyTone(slug);
        const id = `model-${slug}`;
        return (
          <article
            key={id}
            id={id}
            tabIndex={-1}
            aria-labelledby={`${id}-title`}
            className="model-case"
          >
            <div className="pt-5 sm:pt-9">
              <h3 id={`${id}-title`} className="w-fit text-pretty text-2xl leading-tight sm:text-3xl">
                <span className="sr-only">{title} · </span>
                {example.question}
              </h3>
              <ol className="mt-4 grid gap-x-7 sm:mt-8 md:grid-cols-4">
                {example.steps.map((body, index) => (
                  <li key={copy.steps[index]} className="model-step">
                    <div className="flex items-baseline gap-2 sm:gap-3">
                      <span aria-hidden="true" className={`text-xs tabular-nums ${tone.label}`}>0{index + 1}</span>
                      <h4 className="text-base font-medium leading-6 sm:text-lg">{copy.steps[index]}</h4>
                    </div>
                    <p className="text-pretty text-[15px] leading-6 text-[#c2beb5]">{body}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-[#3b3b39] pt-5 sm:mt-6">
                <div className="max-w-2xl">
                  <p className={`eyebrow mb-2 ${tone.label}`}>{copy.outcomeLabel}</p>
                  <p className="text-pretty text-base leading-7">{example.outcome}</p>
                </div>
                <a
                  href={example.resource.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory underline decoration-[#77684e] underline-offset-8 hover:text-brass"
                >
                  {example.resource.label}<span aria-hidden="true">↗</span>
                  <span className="sr-only">{externalLinkLabel}</span>
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
