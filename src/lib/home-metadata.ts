import type { Metadata } from "next";
import { homeIdentity, socialImageSize } from "@/lib/site-meta";
import { getSiteUrl } from "@/lib/site-url";

export function homeMetadata(locale: keyof typeof homeIdentity): Metadata {
  const { title, description, sectors, positioning, lines } = homeIdentity[locale];
  const zh = locale === "zh";
  const base = zh ? "/zh" : "";
  const alt = ["Xentra", lines.join(zh ? "" : " "), ...sectors].join(" · ");
  return {
    metadataBase: new URL(getSiteUrl()),
    title,
    description,
    keywords: ["Xentra", positioning, ...sectors],
    authors: [{ name: "Xentra" }],
    creator: "Xentra",
    manifest: `${base}/manifest.webmanifest`,
    alternates: {
      canonical: base || "/",
      languages: { en: "/", "zh-CN": "/zh", "x-default": "/" },
    },
    openGraph: {
      title,
      description,
      siteName: "Xentra",
      type: "website",
      url: base || "/",
      locale: zh ? "zh_CN" : "en_US",
      alternateLocale: zh ? "en_US" : "zh_CN",
      images: [{ ...socialImageSize, url: `${base}/opengraph-image`, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: `${base}/twitter-image`, alt }],
    },
    icons: { icon: "/favicon.svg" },
  };
}
