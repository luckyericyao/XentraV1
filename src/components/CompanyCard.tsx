import { getCompanyTone } from "@/lib/company-tone";
import type { Company, SiteContent } from "@/lib/content";

type CompanyCardProps = {
  company: Company;
  copy: SiteContent["companies"];
};

export function CompanyCard({ company, copy }: CompanyCardProps) {
  const tone = getCompanyTone(company.slug);
  return (
    <article id={company.slug} data-company-card tabIndex={-1}
      aria-labelledby={`${company.slug}-title`}
      className={`grid min-w-0 content-between gap-3 border-t py-5 lg:py-7 ${tone.rail}`}>
      <div>
        <p className={`eyebrow ${tone.label}`}>{company.vertical}</p>
        <h3 id={`${company.slug}-title`} className="mt-3 text-2xl font-medium lg:text-3xl">{company.title}</h3>
        <p className="mt-2 text-pretty text-[15px] leading-6 text-muted">{company.headline}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
        <a
          href={company.task.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${company.task.label} · ${company.title} (${copy.externalLinkLabel})`}
          className={`inline-flex min-h-11 items-center gap-2 font-medium hover:underline underline-offset-4 ${tone.label}`}
        >
          {company.task.label}<span aria-hidden="true">↗</span>
        </a>
        <a
          href={`#${company.slug}-chapter`}
          aria-label={`${copy.chapterLabel}: ${company.title}`}
          className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-ivory"
        >
          {copy.chapterLabel}<span aria-hidden="true">↓</span>
        </a>
      </div>
    </article>
  );
}
