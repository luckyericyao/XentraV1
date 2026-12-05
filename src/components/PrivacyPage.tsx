import { Header } from "@/components/Header";
import { siteContent, type Locale } from "@/lib/content";
import { publicContact } from "@/lib/public-config";
import { privacyReviewDate } from "@/lib/site-meta";

type PrivacySection = {
  id: string;
  title: string;
  body: string[];
  showCompanyLinks?: boolean;
};

type PrivacyPageCopy = {
  lang: string;
  navLabel: string;
  homeLabel: string;
  languageLabel: string;
  languageHref: string;
  languageLang: string;
  eyebrow: string;
  title: string;
  intro: string;
  reviewedLabel: string;
  sections: PrivacySection[];
  contactLabel: string;
  contactBody: string;
  contactHref: string;
  contactExternalLinkLabel: string;
  homeHref: string;
  footer: string;
  footerHomeLabel: string;
  companyLinksLabel: string;
  companyExternalLinkLabel: string;
};

const privacyCopy: Record<Locale, PrivacyPageCopy> = {
  en: {
    lang: "en",
    navLabel: "Privacy navigation",
    homeLabel: "Home",
    languageLabel: "中文",
    languageHref: "/zh/privacy",
    languageLang: "zh-CN",
    eyebrow: "Trust note",
    title: "Privacy, in plain terms.",
    intro:
      "How the Xentra group homepage handles information. This page describes the current public site, not the separate practices of its operating companies.",
    reviewedLabel: `Last reviewed ${privacyReviewDate.english}`,
    sections: [
      {
        id: "privacy-site",
        title: "On this site",
        body: [
          "The Xentra homepage is a public company page, not an account or product portal. You can browse it without creating an account, completing a web form, or submitting personal information.",
          "The page does not use embedded analytics, advertising pixels, or an account system. The hosting provider may process standard technical request data to serve and protect the site under its own terms.",
        ],
      },
      {
        id: "privacy-contact-link",
        title:
          publicContact.kind === "profile"
            ? "Public build record"
            : "Contact by email",
        body:
          publicContact.kind === "profile"
            ? [
                "Xentra does not collect partnership messages on this site. The build-record link opens the repository owner's verified public profile in a new tab.",
                "Activity on that destination is governed by its own terms and privacy practices. Do not post confidential client material or sensitive personal data through a public channel.",
              ]
            : [
                "The contact link opens your email client. Information you choose to send is used to respond to the inquiry you initiated.",
                "Please do not send passwords, confidential client material, or sensitive personal data in an initial email.",
              ],
      },
      {
        id: "privacy-intake",
        title: "No hidden intake",
        body: [
          "The partnership pathways on the homepage are descriptions, not forms or submission controls. Browsing or selecting nothing creates no contact record.",
        ],
      },
      {
        id: "privacy-companies",
        title: "Operating companies",
        body: [
          "Links to AI Agent Coach, Localhost, and BioAxis lead to separate sites with their own products, infrastructure, and information practices. Review the relevant site's terms before submitting anything there.",
        ],
        showCompanyLinks: true,
      },
    ],
    contactLabel:
      publicContact.kind === "profile"
        ? "Public record for this site"
        : "Questions about this page",
    contactBody:
      publicContact.kind === "profile"
        ? "To review the public repositories behind the current Xentra portfolio, use the verified profile below:"
        : "For questions about the Xentra homepage or a partnership inquiry, use the verified email below:",
    contactHref: publicContact.href,
    contactExternalLinkLabel: "opens in a new tab",
    homeHref: "/",
    footer: "Xentra — AI-native operating group for trust-heavy markets.",
    footerHomeLabel: "Return to Xentra",
    companyLinksLabel: "Public company sites",
    companyExternalLinkLabel: "opens in a new tab",
  },
  zh: {
    lang: "zh-CN",
    navLabel: "隐私说明导航",
    homeLabel: "首页",
    languageLabel: "EN",
    languageHref: "/privacy",
    languageLang: "en",
    eyebrow: "信任说明",
    title: "隐私说明。",
    intro:
      "这里说明 Xentra 集团主页如何处理信息，不代表旗下业务公司的独立数据实践。",
    reviewedLabel: `最近核验：${privacyReviewDate.chinese}`,
    sections: [
      {
        id: "privacy-site",
        title: "本页会处理什么",
        body: [
          "Xentra 主页是集团公开介绍页，不是账户或产品后台。浏览页面不需要注册、填写网页表单或提交个人信息。",
          "本页没有嵌入式分析工具、广告像素或账号系统。托管服务商仍可能按其规则处理提供页面和保护站点所需的标准技术数据。",
        ],
      },
      {
        id: "privacy-contact-link",
        title: publicContact.kind === "profile" ? "公开构建记录" : "通过邮件联系",
        body:
          publicContact.kind === "profile"
            ? [
                "Xentra 不在本页收集合作信息。构建记录链接会在新窗口打开仓库所有者已核验的公开档案。",
                "该页面的信息处理遵循对应平台的规则。请不要通过公开渠道发布客户机密或敏感个人信息。",
              ]
            : [
                "联系链接会打开你的邮件客户端。你主动发送的信息将用于回复咨询。",
                "首次联系时，请不要发送密码、客户机密或敏感个人信息。",
              ],
      },
      {
        id: "privacy-intake",
        title: "不做隐形收集",
        body: [
          "首页展示的合作方向只是说明，不是表单或提交入口。仅浏览页面不会生成联系记录。",
        ],
      },
      {
        id: "privacy-companies",
        title: "旗下业务公司",
        body: [
          "AI Agent Coach、Localhost 和 BioAxis 都是独立网站，拥有各自的产品、基础设施与信息处理方式。在对应网站提交信息前，请阅读该网站的说明。",
        ],
        showCompanyLinks: true,
      },
    ],
    contactLabel:
      publicContact.kind === "profile" ? "本页公开记录" : "关于本页的问题",
    contactBody:
      publicContact.kind === "profile"
        ? "如需核对当前 Xentra 业务背后的公开代码仓库，请使用下方已核验档案："
        : "如需询问 Xentra 主页或合作事宜，请使用下方已核验邮箱：",
    contactHref: publicContact.href,
    contactExternalLinkLabel: "在新窗口打开",
    homeHref: "/zh",
    footer: "Xentra — 把复杂市场，做成可信系统。",
    footerHomeLabel: "返回 Xentra",
    companyLinksLabel: "公开业务网站",
    companyExternalLinkLabel: "在新窗口打开",
  },
};

type PrivacyPageProps = {
  locale: Locale;
};

export function PrivacyPage({ locale }: PrivacyPageProps) {
  const copy = privacyCopy[locale];
  const companyItems = siteContent[locale].companies.items;

  return (
    <>
      <Header
        homeHref={copy.homeHref}
        skipTargetId="privacy-title"
        navItems={[{ label: copy.homeLabel, href: copy.homeHref }]}
        languageSwitch={{
          label: copy.languageLabel,
          href: copy.languageHref,
          lang: copy.languageLang,
        }}
      />
      <main
        id="top"
        tabIndex={-1}
        lang={copy.lang}
        className={`min-h-svh bg-[#070809] text-[#F2EFE8] ${
          locale === "zh" ? "cjk" : ""
        }`}
      >
        <section
          aria-labelledby="privacy-title"
          className="border-b border-[#2A2D33] px-5 py-24 sm:px-8 lg:py-32"
        >
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-20">
            <div>
              <p className="eyebrow mb-6 text-[#C6A15B]">{copy.eyebrow}</p>
              <h1
                id="privacy-title"
                data-skip-target
                tabIndex={-1}
                className="font-serif text-balance text-5xl font-normal leading-[0.98] sm:text-6xl lg:text-8xl"
              >
                {copy.title}
              </h1>
            </div>
            <div className="max-w-xl">
              <p className="text-base leading-8 text-[#A6A39A] sm:text-lg">
                {copy.intro}
              </p>
              <p className="eyebrow mt-6 text-[#8D97A5]">
                {copy.reviewedLabel}
              </p>
            </div>
          </div>
        </section>

        <section
          aria-label={copy.eyebrow}
          className="px-5 py-16 sm:px-8 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl border-t border-[#2A2D33]">
              {copy.sections.map((section, index) => (
                <article
                  key={section.id}
                  className="grid gap-6 border-b border-[#2A2D33] py-8 sm:grid-cols-[8rem_1fr] sm:gap-10 sm:py-10"
                >
                  <p className="eyebrow pt-1 text-[#B49459]">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <div>
                    <h2
                      id={section.id}
                      data-reading-stop
                      tabIndex={-1}
                      className="text-2xl font-semibold leading-tight text-[#F2EFE8] sm:text-3xl"
                    >
                      {section.title}
                    </h2>
                    <div className="mt-5 space-y-4 text-base leading-8 text-[#A6A39A]">
                      {section.body.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    {section.showCompanyLinks ? (
                      <div className="mt-6 border-t border-[#2A2D33] pt-5">
                        <p className="eyebrow text-[#B49459]">
                          {copy.companyLinksLabel}
                        </p>
                        <ul className="mt-3 border-y border-[#2A2D33]">
                          {companyItems.map((company) => (
                            <li
                              key={company.slug}
                              className="border-b border-[#2A2D33] last:border-b-0"
                            >
                              <a
                                href={company.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${company.title} (${copy.companyExternalLinkLabel})`}
                                className="group flex min-h-12 items-center justify-between gap-4 text-sm text-[#A6A39A] transition hover:text-[#F2EFE8]"
                              >
                                <span>{company.title}</span>
                                <span
                                  aria-hidden="true"
                                  className="text-[#B49459] transition group-hover:translate-x-1 group-hover:text-[#C6A15B]"
                                >
                                  &#8599;
                                </span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-20 border-t border-[rgba(198,161,91,0.24)] pt-8 sm:mt-28 sm:flex sm:items-end sm:justify-between sm:gap-10">
              <div>
                <h2 id="privacy-next-step" data-reading-stop tabIndex={-1} className="eyebrow text-[#B49459]">
                  {copy.contactLabel}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-8 text-[#A6A39A]">
                  {copy.contactBody}{" "}
                  <a
                    href={copy.contactHref}
                    target={publicContact.opensNewWindow ? "_blank" : undefined}
                    rel={
                      publicContact.opensNewWindow
                        ? "noopener noreferrer"
                        : undefined
                    }
                    aria-label={
                      publicContact.opensNewWindow
                        ? `${publicContact.value} (${copy.contactExternalLinkLabel})`
                        : publicContact.value
                    }
                    className="text-[#F2EFE8] underline decoration-[rgba(198,161,91,0.52)] underline-offset-4 transition hover:text-[#C6A15B]"
                  >
                    {publicContact.value}
                  </a>
                  .
                </p>
              </div>
              <a
                href={copy.homeHref}
                className="mt-8 inline-flex min-h-11 items-center rounded-md border border-[rgba(198,161,91,0.42)] px-5 text-sm font-medium text-[#F2EFE8] transition hover:border-[#C6A15B] hover:text-[#C6A15B] sm:mt-0"
              >
                {copy.footerHomeLabel}
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-[#2A2D33] bg-[#070809] px-5 py-8 text-[#9B978E] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>{copy.footer}</p>
          <a
            href={copy.homeHref}
            className="text-[#A6A39A] transition hover:text-[#F2EFE8]"
          >
            {copy.footerHomeLabel}
          </a>
        </div>
      </footer>
    </>
  );
}
