import { getCompanyTone } from "@/lib/company-tone";
import type { SiteContent } from "@/lib/content";

type OperatingFlowProps = {
  copy: SiteContent["model"];
  companyCopy: SiteContent["companies"];
};

export function OperatingFlow({ copy, companyCopy }: OperatingFlowProps) {
  const { items: companies, externalLinkLabel, destinationLanguage } = companyCopy;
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
      {companies.map(({ slug, title, example, task }) => {
        const primary = example.task ?? task;
        const actions = example.resource ? [primary, example.resource] : [primary];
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
              <div className="model-result">
                <div className={`border-l-2 pl-4 sm:pl-5 ${tone.border}`}>
                  <p className={`eyebrow mb-2 ${tone.label}`}>{copy.outcomeLabel}</p>
                  <p className="max-w-2xl text-pretty text-base leading-7 text-[#d8d4ca] sm:text-lg">{example.outcome}</p>
                </div>
                <div className="model-actions">
                  {actions.map(({ href, label }, index) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={index === 0
                        ? `rounded-sm border px-3 font-medium hover:bg-surface-elevated sm:px-5 ${tone.border} ${tone.label} ${tone.hover}`
                        : "text-ivory hover:text-brass"}
                    >
                      <span>{label}</span>
                      {destinationLanguage && <span className="text-xs text-muted">{destinationLanguage}</span>}
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only">{title} · {externalLinkLabel}</span>
                    </a>
                  ))}
                </div>
              </div>
              <ol className="mt-5 grid gap-x-7 sm:mt-8 md:grid-cols-4">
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
              <a
                href={`#${slug}-chapter`}
                className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ivory"
              >
                {copy.chapterLabel} {title}<span aria-hidden="true">↑</span>
              </a>
            </div>
          </article>
        );
      })}
    </div>
  );
}
