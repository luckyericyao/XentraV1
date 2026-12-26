export const portfolioCaptureDate = {
  english: "13 Aug 2026",
  chinese: "2026.08.13",
} as const;

export const privacyReviewDate = {
  iso: "2026-08-13",
  english: "13 Aug 2026",
  chinese: "2026.08.13",
} as const;

export const socialImageSize = { width: 1200, height: 630 };

export const homeIdentity = {
  en: {
    title: "Xentra | AI-native operating group",
    positioning: "AI-native operating group",
    description: "Xentra is an AI-native operating group. Its three companies focus on enterprise AI workflows, private travel in China and life science sourcing.",
    lines: ["Decision infrastructure", "for trust-heavy markets."],
    sectors: ["Enterprise AI workflows", "Private travel in China", "Life science sourcing"],
  },
  zh: {
    title: "Xentra | 把复杂市场，做成可信系统",
    positioning: "AI 原生运营集团",
    description: "Xentra 是一家 AI 原生运营集团，旗下三家公司分别专注于企业 AI 工作流、中国私人旅行和生命科学耗材采购。集团开发共用工具，制定人工复核标准。",
    lines: ["把复杂市场，", "做成可信系统。"],
    sectors: ["企业 AI 工作流", "中国私人旅行", "生命科学耗材采购"],
  },
} as const;

export const letterShareImages = {
  en: { ...socialImageSize, url: "/letter/share-image", alt: "Xentra founder letter" },
  zh: { ...socialImageSize, url: "/zh/letter/share-image", alt: "Xentra 创始人手记" },
} as const;

// Page edits do not renew screenshot or privacy-review dates.
export const sitePageDates = {
  home: "2026-12-26",
  letter: "2026-12-13",
  privacy: "2026-08-13",
} as const;
