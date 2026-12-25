import type { Metadata, Viewport } from "next";
import { homeMetadata } from "@/lib/home-metadata";
import { DocumentLanguage } from "@/components/DocumentLanguage";
import { instrumentSans, newsreader } from "../fonts";
import "../globals.css";

const languageBootstrap = `(() => {
  const isChinese = window.location.pathname === "/zh" || window.location.pathname.startsWith("/zh/");
  document.documentElement.lang = isChinese ? "zh-CN" : "en";
})();`;

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#070809",
};

export const metadata: Metadata = homeMetadata("zh");

export default function ChineseRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${instrumentSans.variable} ${newsreader.variable}`}
    >
      <body>
        <script
          id="document-language-bootstrap"
          dangerouslySetInnerHTML={{ __html: languageBootstrap }}
        />
        <DocumentLanguage />
        {children}
      </body>
    </html>
  );
}
