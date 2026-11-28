import type { Metadata } from "next";
import { PrivacyPage } from "@/components/PrivacyPage";

const title = "Privacy | Xentra";
const description =
  "A plain-language note on how the Xentra group homepage handles information.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/privacy",
    languages: {
      en: "/privacy",
      "zh-CN": "/zh/privacy",
      "x-default": "/privacy",
    },
  },
  openGraph: {
    title,
    description,
    siteName: "Xentra",
    type: "website",
    url: "/privacy",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function Privacy() {
  return <PrivacyPage locale="en" />;
}
