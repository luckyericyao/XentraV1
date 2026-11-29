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

export const letterShareImages = {
  en: { ...socialImageSize, url: "/letter/share-image", alt: "Xentra founder letter" },
  zh: { ...socialImageSize, url: "/zh/letter/share-image", alt: "Xentra 创始人手记" },
} as const;

// Page edits do not renew screenshot or privacy-review dates.
export const sitePageDates = {
  home: "2026-11-24",
  letter: "2026-11-24",
  privacy: "2026-08-13",
} as const;
