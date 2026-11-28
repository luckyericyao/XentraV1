import type { Metadata } from "next";
import { PrivacyPage } from "@/components/PrivacyPage";

const title = "隐私说明 | Xentra";
const description = "Xentra 集团主页如何处理信息的简明说明。";

export const metadata: Metadata = {
  title,
  description,
  other: {
    "content-language": "zh-CN",
  },
  alternates: {
    canonical: "/zh/privacy",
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
    url: "/zh/privacy",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function ChinesePrivacy() {
  return <PrivacyPage locale="zh" />;
}
