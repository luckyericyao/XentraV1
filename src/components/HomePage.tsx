import { getCompanyTone } from "@/lib/company-tone";
import { CompanyCard } from "@/components/CompanyCard";
import { ContactActions } from "@/components/ContactActions";
import { DecisionGraph } from "@/components/DecisionGraph";
import { Header } from "@/components/Header";
import { OperatingFlow } from "@/components/OperatingFlow";
import { PortfolioChapters } from "@/components/PortfolioChapters";
import { StructuredData } from "@/components/StructuredData";
import { siteContent } from "@/lib/content";
import type { Locale } from "@/lib/content";

type HomePageProps = {
  locale: Locale;
};

export function HomePage({ locale }: HomePageProps) {
  const content = siteContent[locale];
  const zh = locale === "zh";
  const companies = content.companies.items;

  return (
    <>
      <StructuredData locale={locale} />
      <Header
        skipTargetId="hero-title"
        exampleSlugs={companies.map(({ slug }) => slug)}
        navItems={content.navItems}
        languageSwitch={content.languageSwitch}
      />
      <main
        id="top"
        tabIndex={-1}
        lang={content.lang}
        className={zh ? "cjk" : undefined}
      >
        <section aria-labelledby="hero-title" className="opening relative isolate overflow-hidden bg-background px-5 sm:px-8">
          <div className="hero-color-field" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl">
            <div className="opening-layout">
              <div className="min-w-0">
                <p className="eyebrow mb-6 flex items-center gap-3 text-brass">
                  <span className="h-px w-8 bg-current" aria-hidden="true" />
                  {content.hero.eyebrow}
                </p>
                <h1 id="hero-title" data-skip-target tabIndex={-1} className="hero-title text-balance">
                  {content.hero.titleLines?.map((line) => (
                    <span key={line} className="block">{line}</span>
                  )) ?? content.hero.title}
                </h1>
                <p className="mt-6 max-w-[34rem] whitespace-pre-line text-balance text-base leading-7 text-[#c4c0b7] sm:text-lg sm:leading-8">
                  {content.hero.body}
                </p>
                <div className="opening-actions mt-7 flex flex-wrap items-center gap-x-7 gap-y-2 sm:mt-9">
                  <a href={content.hero.primaryHref} className="inline-flex min-h-12 items-center gap-5 rounded-sm bg-[#debf87] px-5 text-sm font-semibold text-[#171410] transition hover:bg-[#f1d4a2]">
                    {content.hero.primaryCta}<span aria-hidden="true">↓</span>
                  </a>
                  <a href={content.hero.secondaryHref} className="inline-flex min-h-11 items-center gap-3 text-sm text-ivory underline decoration-[#77684e] underline-offset-8 hover:text-brass">{content.hero.secondaryCta}</a>
                </div>
              </div>
              <DecisionGraph />
            </div>
            <div className="opening-index" aria-label={content.companies.title} role="group">
              {companies.map((company, i) => (
                <a key={company.slug} href={`#${company.slug}-chapter`}
                  className="group flex min-w-0 items-center gap-4 hover:text-brass">
                  <span className="text-xs tabular-nums text-brass" aria-hidden="true">0{i+1}</span>
                  <span className="min-w-0">
                    <span className="block text-lg font-medium leading-tight sm:text-xl">{company.title}</span>
                    <span className="mt-1 block text-sm text-muted">{company.vertical}</span>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-xl text-[#b4a686] transition-transform group-hover:translate-y-1">↘</span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section id="thesis" tabIndex={-1} aria-labelledby="thesis-title" className="section-band bg-surface px-5 sm:px-8">
          <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1fr_1.5fr] lg:items-center">
            <div>
              <p className="eyebrow mb-5 text-brass">{content.thesis.eyebrow}</p>
              <h2 id="thesis-title" className="section-title">{content.thesis.title}</h2>
            </div>
            <p className="max-w-2xl text-pretty text-lg leading-8 text-[#cfccc4] lg:text-xl lg:leading-9">{content.thesis.body}</p>
          </div>
        </section>

        <section id="companies" tabIndex={-1} aria-labelledby="companies-title" className="section-band bg-surface px-5 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 id="companies-title" className="section-title">{content.companies.title}</h2>
            <div className="mt-6 grid lg:mt-10 lg:grid-cols-3 lg:gap-10">
              {companies.map((company) => (
                <CompanyCard key={company.slug} company={company} copy={content.companies} />
              ))}
            </div>
          </div>
        </section>

        <PortfolioChapters
          companies={content.companies.items}
          copy={content.portfolio}
          languageSwitch={content.languageSwitch}
          visitLabel={content.companies.visitLabel}
          externalLinkLabel={content.companies.externalLinkLabel}
        />

        <section
          id="model"
          tabIndex={-1}
          aria-labelledby="model-title"
          className="section-band bg-[#070809] px-5 text-[#F2EFE8] sm:px-8"
        >
          <OperatingFlow
            companies={companies}
            copy={content.model}
            externalLinkLabel={content.companies.externalLinkLabel}
          />
        </section>

        {content.build ? (
          <section
            id="build"
            aria-labelledby="build-title"
            className="border-y border-[#2A2D33] bg-[#070809] px-5 py-14 text-[#F2EFE8] sm:px-8 sm:py-16 lg:py-20"
          >
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
              <div>
                <p className="eyebrow mb-4 text-[#C6A15B]">
                  {content.build.eyebrow}
                </p>
                <h2
                  id="build-title"
                  aria-label={content.build.title}
                  className="founder-quote max-w-xl text-balance text-3xl font-normal leading-tight sm:text-4xl lg:text-5xl"
                >
                  {content.build.titleLines
                    ? content.build.titleLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))
                    : content.build.title}
                </h2>
              </div>
              <div className="border-l border-[#2A2D33] pl-5">
                <div className="max-w-xl text-pretty text-base leading-8 text-[#c4c0b7] lg:text-lg">
                  {content.build.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {content.build.signature ? (
                  <div className="mt-6 flex flex-col gap-4 border-t border-[#2A2D33] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="eyebrow flex items-center gap-3 text-[#B49459]">
                      <span
                        aria-hidden="true"
                        className="block h-px w-8 bg-[#8E7445]"
                      />
                      <span>{content.build.signature}</span>
                    </p>
                    {content.build.letterLabel && content.build.letterHref ? (
                      <a
                        href={content.build.letterHref}
                        data-touch-target
                        className="group inline-flex min-h-11 items-center gap-3 text-sm font-medium text-[#A6A39A] transition hover:text-[#F2EFE8]"
                      >
                        {content.build.letterLabel}
                        <span
                          aria-hidden="true"
                          className="text-[#B49459] transition group-hover:translate-x-1"
                        >
                          &#8594;
                        </span>
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        <section
          id="contact"
          tabIndex={-1}
          aria-labelledby="contact-title"
          className="section-band border-t border-[rgba(198,161,91,0.24)] bg-[#101214] px-5 text-[#F2EFE8] sm:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-7 md:grid-cols-2 md:gap-12 lg:gap-20">
              <div className="min-w-0">
                <p className="eyebrow mb-5 text-brass">{content.contact.eyebrow}</p>
                <h2 id="contact-title" className="section-title w-fit text-pretty">
                  {content.contact.title}
                </h2>
                {content.contact.contactExternal ? (
                  <p id="contact-status" className="mt-4 max-w-sm text-pretty leading-7 text-[#c4c0b7]">
                    {content.contact.channelNote}
                  </p>
                ) : (
                  <div className="mt-6 wrap-anywhere">
                    <p className="eyebrow mb-4 text-brass">{content.contact.bodyPrefix}</p>
                    <ContactActions
                      href={content.contact.contactHref}
                      label={content.contact.ctaLabel}
                      value={content.contact.contactValue}
                      note={content.contact.channelNote}
                    />
                  </div>
                )}
              </div>

              <nav aria-labelledby="business-links-title" className="min-w-0">
                <h3 id="business-links-title" className="eyebrow mb-4 text-brass">
                  {content.contact.companiesLabel}
                </h3>
                {companies.map(({ slug, task, title }) => (
                  <a
                    key={slug}
                    href={task.href}
                    data-company-task={slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-16 items-center gap-3 border-t border-[#393a38] py-3 last:border-b hover:text-brass focus-visible:text-brass"
                  >
                    <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="font-medium sm:text-lg">{task.label}</span>
                      <span className="text-sm text-[#bcb8af]">{title}</span>
                    </span>
                    <span aria-hidden="true" className={`text-xl transition-transform group-hover:translate-x-1 ${getCompanyTone(slug).label}`}>↗</span>
                    <span className="sr-only">{content.companies.externalLinkLabel}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-10 sm:mt-14">
              <h3 id="partners-title" className="mb-5 text-xl font-medium sm:text-2xl">
                {content.contact.pathwaysLabel}
              </h3>
              <ul aria-labelledby="partners-title" className="grid border-y border-[#343638] md:grid-cols-3">
                {content.contact.pathways.map(({ audience, body }) => (
                  <li
                    key={audience}
                    className="border-b border-[#343638] py-5 last:border-b-0 md:border-r md:border-b-0 md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
                  >
                    <h4 className="font-medium text-[#dec18f]">{audience}</h4>
                    <p className="mt-2 max-w-sm text-pretty text-[15px] leading-6 text-[#bcb8af]">{body}</p>
                  </li>
                ))}
              </ul>
            </div>

            {content.directions ? (
              <details id="directions" data-reading-stop tabIndex={-1} className="relative mt-9 border-b border-[#2A2D33] pb-6">
                <summary className="group flex cursor-pointer list-none items-center justify-between gap-6">
                  <div>
                    <p className="eyebrow text-[#B49459]">{content.directions.eyebrow}</p>
                    <h3 id="directions-title" className="mt-3 text-pretty text-xl font-medium leading-7 text-[#F2EFE8] sm:text-2xl sm:leading-8">
                      {content.directions.title}
                    </h3>
                  </div>
                  <span aria-hidden="true" className="disclosure-icon text-2xl font-light text-[#B49459] transition duration-300">+</span>
                </summary>
                {/* Keep the fragment inside the collapsed body, but land at the section's start. */}
                <div
                  id="directions-content"
                  data-reading-content
                  tabIndex={-1}
                  role="group"
                  aria-labelledby="directions-title"
                  aria-describedby="directions-body"
                  className="pointer-events-none absolute inset-x-0 top-0"
                />
                <div id="directions-body" className="mt-6 max-w-2xl space-y-3 text-sm leading-6 text-[#A6A39A]">
                  {content.directions.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <ol className="mt-6 grid border-t border-[#2A2D33] sm:grid-cols-2 lg:grid-cols-5">
                  {content.directions.signals.map((signal, index) => (
                    <li key={signal} className="grid grid-cols-[2rem_1fr] gap-3 py-4 sm:grid-cols-1 sm:gap-3 sm:pr-6">
                      <span className="eyebrow pt-1 text-[#B49459]">{String(index + 1).padStart(2, "0")}</span>
                      <p className="text-sm leading-6 text-[#A6A39A]">{signal}</p>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}
          </div>
        </section>
      </main>

      <footer className="bg-[#070809] px-5 py-10 text-[#9B978E] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 border-t border-[#2A2D33] pt-8 lg:flex-row">
          <p className="text-sm leading-6 text-[#A6A39A]">
            {content.footer.line}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {content.companies.items.map((company) => (
              <a
                key={`${company.slug}-footer`}
                href={company.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${company.title} (${content.companies.externalLinkLabel})`}
                className="inline-flex items-center gap-1.5 text-sm transition hover:text-[#F2EFE8]"
              >
                {company.title}
                <span aria-hidden="true" className="text-[#B49459]">&#8599;</span>
              </a>
            ))}
            <a
              href={content.footer.letterHref}
              className="text-sm transition hover:text-[#F2EFE8]"
            >
              {content.footer.letterLabel}
            </a>
            <a
              href={content.contact.contactHref}
              target={content.contact.contactExternal ? "_blank" : undefined}
              rel={
                content.contact.contactExternal
                  ? "noopener noreferrer"
                  : undefined
              }
              aria-label={
                content.contact.contactExternal
                  ? `${content.contact.ctaLabel} (${content.contact.externalLinkLabel})`
                  : content.contact.ctaLabel
              }
              className="inline-flex items-center gap-1.5 text-sm transition hover:text-[#F2EFE8]"
            >
              {content.contact.ctaLabel}
              <span aria-hidden="true" className="text-[#B49459]">
                &#8599;
              </span>
            </a>
            <a
              href={content.footer.privacyHref}
              className="text-sm transition hover:text-[#F2EFE8]"
            >
              {content.footer.privacyLabel}
            </a>
            <a
              href="#top"
              aria-label={content.footer.backToTopLabel}
              title={content.footer.backToTopLabel}
              className="inline-flex size-11 items-center justify-center rounded-md border border-[#2A2D33] text-base text-[#A6A39A] transition hover:border-[rgba(198,161,91,0.46)] hover:text-[#F2EFE8]"
            >
              <span aria-hidden="true">&#8593;</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
