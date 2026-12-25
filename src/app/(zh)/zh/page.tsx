import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";

export const metadata: Metadata = {
  other: { "content-language": "zh-CN" },
};

export default function ChineseHome() {
  return <HomePage locale="zh" />;
}
