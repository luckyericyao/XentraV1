import { BusinessExample } from "@/components/BusinessExample";
import Image from "next/image";
import { getCompanyTone } from "@/lib/company-tone";
import type { Company, SiteContent } from "@/lib/content";

type PortfolioChaptersProps = {
  companies: Company[];
  copy: SiteContent["portfolio"];
  languageSwitch: SiteContent["languageSwitch"];
  visitLabel: string;
  externalLinkLabel: string;
};

// Match the chapter gutters, grid gap, and capped 64% evidence column.
const evidenceSizes = [
  "(min-width: 84rem) 48rem",
  "(min-width: 80rem) calc(64vw - 5.75rem)",
  "(min-width: 64rem) calc(64vw - 4.75rem)",
  "(min-width: 40rem) calc(100vw - 4rem)",
  "calc(100vw - 2.5rem)",
].join(", ");

export function PortfolioChapters({
  companies,
  copy,
  languageSwitch,
  visitLabel,
  externalLinkLabel,
}: PortfolioChaptersProps) {
  const alternateLanguage = languageSwitch.lang === "en" ? "English" : "中文";

  return (
    <div className="border-b border-[#2A2D33] bg-[#070809] text-[#F2EFE8]">
      <section
        id="portfolio"
        tabIndex={-1}
        aria-labelledby="portfolio-title"
        className="section-band px-5 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_0.7fr] lg:items-end">
            <div>
              <p className="eyebrow mb-5 text-[#C6A15B]">{copy.eyebrow}</p>
              <h2
                id="portfolio-title"
                className="section-title"
              >
                {copy.title}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-7 text-[#A6A39A] sm:text-lg sm:leading-8">
              {copy.body}
            </p>
          </div>
        </div>
      </section>

      <div>
        {companies.map((company, index) => {
          const tone = getCompanyTone(company.slug);
          const previousCompany = companies[index - 1];
          const nextCompany = companies[index + 1];
          const previousHref = previousCompany
            ? `#${previousCompany.slug}-chapter`
            : "#portfolio";
          const nextHref = nextCompany ? `#${nextCompany.slug}-chapter` : "#model";
          const previousLabel = previousCompany
            ? copy.previousLabel
            : copy.backLabel;
          const previousTitle = previousCompany?.title ?? "Xentra";
          const nextLabel = nextCompany ? copy.nextLabel : copy.modelLabel;

          return (
            <article
              key={`${company.slug}-chapter`}
              id={`${company.slug}-chapter`}
              tabIndex={-1}
              data-portfolio-tone={tone.tone}
              aria-labelledby={`${company.slug}-chapter-title`}
              className="portfolio-chapter relative isolate overflow-clip border-t border-[#2A2D33] px-5 py-[var(--portfolio-chapter-inset)] [--portfolio-chapter-inset:3rem] sm:px-8 sm:[--portfolio-chapter-inset:4rem] lg:flex lg:flex-col lg:items-center lg:[--portfolio-chapter-inset:3.5rem]"
            >
              <div className="portfolio-chapter-field" aria-hidden="true" />
              <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 sm:gap-14 lg:grid-cols-[0.72fr_1.28fr] lg:items-center xl:gap-20">
                <div className="portfolio-chapter-copy lg:self-start">
                  <div className="flex items-center gap-4">
                    <span
                      className={`eyebrow ${tone.label}`}
                    >
                      {company.vertical}
                    </span>
                    <span className="h-px flex-1 bg-[#2A2D33]" aria-hidden="true" />
                    <span className="text-xs tabular-nums text-[#8D97A5]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3
                    id={`${company.slug}-chapter-title`}
                    className="mt-6 text-balance text-4xl font-semibold leading-tight sm:mt-8 sm:text-5xl"
                  >
                    {company.title}
                  </h3>
                  <p className="mt-4 max-w-xl text-pretty text-xl leading-8 text-[#F2EFE8] sm:mt-5 sm:text-2xl sm:leading-9">
                    {company.headline}
                  </p>
                  <p className="mt-5 text-base leading-7 text-muted">{company.status}</p>
                  <a href={company.task.href} target="_blank" rel="noopener noreferrer"
                    aria-label={`${company.task.label} · ${company.title} (${externalLinkLabel})`}
                    className={`mt-7 inline-flex min-h-12 items-center gap-4 rounded-sm border px-5 text-base font-medium transition hover:bg-surface-elevated ${tone.border} ${tone.label} ${tone.hover}`}>
                    {company.task.label}<span aria-hidden="true">↗</span>
                  </a>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <a href={`#model-${company.slug}`}
                      className="inline-flex min-h-11 items-center gap-2 text-sm text-ivory hover:text-brass">
                      {company.example.linkLabel}
                      <span aria-hidden="true">↓</span>
                    </a>
                    <a
                      href={company.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${visitLabel}: ${company.title} (${externalLinkLabel})`}
                      className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ivory"
                    >
                      {visitLabel}
                      <span aria-hidden="true">&#8599;</span>
                    </a>
                    <a
                      href={`${languageSwitch.href}#${company.slug}-chapter`}
                      hrefLang={languageSwitch.lang}
                      lang={languageSwitch.lang}
                      aria-label={`${company.title} / ${alternateLanguage}`}
                      className="inline-flex min-h-11 items-center px-2 text-sm text-[#A6A39A] underline decoration-[#6F7782] underline-offset-4 hover:text-[#F2EFE8]"
                    >
                      {alternateLanguage}
                    </a>
                  </div>
                </div>

                <div className="portfolio-evidence min-w-0 overflow-hidden rounded-sm border border-[#303134] bg-[#0A0B0C]">
                  <BusinessExample company={company} zh={languageSwitch.lang === "en"} sizes={evidenceSizes} />
                  <details id={`${company.slug}-archive`} data-reading-stop tabIndex={-1} className="border-t border-[#343537]">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-2 text-sm text-muted hover:text-ivory">
                      {copy.evidenceLabel}
                      <span aria-hidden="true" className="disclosure-icon text-xl">+</span>
                    </summary>
                    <figure
                      id={`${company.slug}-archive-content`}
                      data-reading-content
                      tabIndex={-1}
                      aria-labelledby={`${company.slug}-chapter-title ${company.slug}-capture-date`}
                    >
                      <figcaption className="flex min-h-12 items-center justify-between gap-4 border-b border-[rgba(242,239,232,0.1)] px-4 py-2 sm:px-5">
                        <div className="min-w-0">
                          <span className="block text-xs font-medium text-[#A6A39A]">
                            {copy.evidenceLabel}
                          </span>
                          <a
                            href={company.evidence.sourceHref}
                            data-touch-target
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${copy.evidenceSourceLabel}: ${company.title} (${externalLinkLabel})`}
                            className="inline-flex min-h-8 items-center gap-1 text-xs text-[#A6A39A] underline decoration-[#6F7782] underline-offset-4 hover:text-[#F2EFE8]"
                          >
                            {copy.evidenceSourceLabel}
                            <span aria-hidden="true">&#8599;</span>
                          </a>
                        </div>
                        <span className="flex flex-col items-end gap-1 text-[10px] font-medium leading-none text-[#A6A39A] sm:text-[11px]">
                          <span className="flex items-center gap-2">
                            <span
                              className={`size-1.5 rounded-full ${tone.dot}`}
                              aria-hidden="true"
                            />
                            {company.title}
                          </span>
                          <span id={`${company.slug}-capture-date`} className="text-xs font-normal text-[#aab1bc]">
                            {copy.evidenceVerifiedLabel}
                          </span>
                        </span>
                      </figcaption>
                      <a
                        href={company.evidence.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${copy.screenshotLabel}: ${company.title} (${externalLinkLabel})`}
                        aria-describedby={`${company.slug}-evidence-image ${company.slug}-capture-date`}
                        className="group block overflow-hidden"
                      >
                        <Image
                          id={`${company.slug}-evidence-image`}
                          src={company.evidence.image}
                          alt={company.evidence.imageAlt}
                          width={1440}
                          height={900}
                          sizes={evidenceSizes}
                          className="aspect-[8/5] h-auto w-full object-cover transition duration-700 group-hover:scale-[1.012]"
                        />
                        <span className="relative flex min-h-11 items-center justify-end gap-2 border-t border-[rgba(242,239,232,0.1)] bg-[#0A0B0C] px-4 text-xs text-[#A6A39A] group-hover:text-[#F2EFE8] sm:px-5">
                          {copy.screenshotLabel}
                          <span aria-hidden="true">&#8599;</span>
                        </span>
                      </a>
                    </figure>
                    <p className="p-5 text-sm text-muted">{copy.evidenceNote}</p>
                  </details>
                  <div className="border-t border-[rgba(242,239,232,0.1)]">
                    <ul
                      aria-label={`${company.title}: ${copy.proofLabel}`}
                      className="grid sm:grid-cols-3"
                    >
                      {company.evidence.proof.map((item) => (
                        <li
                          key={item.label}
                          className="border-b border-[rgba(242,239,232,0.1)] last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"
                        >
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${item.label} (${externalLinkLabel})`}
                            className="group/proof flex min-h-16 w-full items-center gap-3 px-4 py-3 text-sm leading-5 text-[#d6d3ca] transition hover:text-[#F2EFE8] sm:px-5"
                          >
                            <span
                              aria-hidden="true"
                              className={`size-1.5 shrink-0 rounded-full ${tone.dot}`}
                            />
                            <span className="min-w-0 flex-1">{item.label}</span>
                            <span
                              aria-hidden="true"
                              className="text-[#8D97A5] transition group-hover/proof:text-[#C6A15B]"
                            >
                              &#8599;
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              <nav
                aria-label={`${company.title}: ${copy.chapterNavLabel}`}
                className="relative z-10 mx-auto mt-10 flex w-full max-w-7xl items-stretch justify-between gap-6 border-t border-[#2A2D33] pt-5 sm:mt-12 sm:pt-6"
              >
                <a
                  href={previousHref}
                  className="group flex min-h-11 max-w-[48%] flex-col justify-center text-left"
                >
                  <span className={`eyebrow ${tone.label}`}>
                    <span aria-hidden="true" className="mr-2">
                      &#8592;
                    </span>
                    {previousLabel}
                  </span>
                  <span className="mt-2 text-sm text-[#A6A39A] transition group-hover:text-[#F2EFE8]">
                    {previousTitle}
                  </span>
                </a>
                <a
                  href={nextHref}
                  className="group flex min-h-11 max-w-[48%] flex-col justify-center text-right"
                >
                  <span className={`eyebrow ${tone.label}`}>
                    {nextLabel}
                    <span aria-hidden="true" className="ml-2">
                      &#8594;
                    </span>
                  </span>
                  {nextCompany ? (
                    <span className="mt-2 text-sm text-[#A6A39A] transition group-hover:text-[#F2EFE8]">
                      {nextCompany.title}
                    </span>
                  ) : null}
                </a>
              </nav>
            </article>
          );
        })}
      </div>
    </div>
  );
}
