import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const socialImageSize = {
  width: 1200,
  height: 630,
};

type SocialImageLocale = "en" | "zh";
type SocialImageKind = "home" | "letter";

const socialImageCopy: Record<
  SocialImageLocale,
  {
    eyebrow: string;
    title: string[];
    tags: string;
  }
> = {
  en: {
    eyebrow: "AI-Native Operating Group",
    title: ["Decision infrastructure", "for trust-heavy markets."],
    tags: "AI Capability    /    Local Access    /    Scientific Sourcing",
  },
  zh: {
    eyebrow: "AI 原生运营集团",
    title: ["把复杂市场，", "做成可信系统。"],
    tags: "企业 AI 能力    /    本地信任网络    /    生命科学供应",
  },
};

const letterImageCopy = {
  en: {
    eyebrow: "Founder Letter / 01",
    title: ["A company should become", "more trusted as it grows."],
    tags: "13 Aug 2026",
  },
  zh: {
    eyebrow: "创始人手记 / 01",
    title: ["一家公司，", "应该在变大以后，更值得信任。"],
    tags: "2026.08.13",
  },
};

export async function createSocialImage(
  locale: SocialImageLocale = "en",
  kind: SocialImageKind = "home",
) {
  const copy = (kind === "letter" ? letterImageCopy : socialImageCopy)[locale];
  const chineseFont = locale === "zh" ? await readFile(
    join(process.cwd(), "src/app/fonts", kind === "letter"
      ? "noto-sans-sc-letter.ttf"
      : "noto-sans-sc-social.ttf"),
  ) : undefined;

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background:
            "radial-gradient(circle at 18% 10%, rgba(198,161,91,0.16), transparent 38%), #070809",
          color: "#F2EFE8",
          display: "flex",
          flexDirection: "column",
          ...(chineseFont ? { fontFamily: "Noto Sans SC" } : {}),
          height: "100%",
          justifyContent: "space-between",
          padding: "64px 72px",
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            backgroundImage:
              "linear-gradient(rgba(242,239,232,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(242,239,232,0.03) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
            display: "flex",
            inset: 0,
            opacity: 0.55,
            position: "absolute",
          }}
        />
        <div
          style={{
            alignItems: "center",
            display: "flex",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.18em",
            }}
          >
            XENTRA
          </div>
          <div
            style={{
              alignItems: "center",
              color: "#C6A15B",
              display: "flex",
              gap: 16,
            }}
          >
            <div
              style={{
                background: "#C6A15B",
                display: "flex",
                height: 1,
                width: 42,
              }}
            />
            <div
              style={{
                color: "#C6A15B",
                display: "flex",
                fontSize: 14,
                letterSpacing: "0.14em",
                textTransform: locale === "en" ? "uppercase" : "none",
              }}
            >
              {copy.eyebrow}
            </div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 980,
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: chineseFont ? "Noto Sans SC" : "serif",
              fontSize: kind === "letter" ? 68 : 78,
              fontWeight: 400,
              letterSpacing: "-0.025em",
              lineHeight: 1.02,
            }}
          >
            {copy.title.map((line) => (
              <div key={line} style={{ display: "flex" }}>
                {line}
              </div>
            ))}
          </div>
          <div
            style={{
              color: "#A6A39A",
              display: "flex",
              fontSize: 18,
              letterSpacing: "0.08em",
              marginTop: 42,
              textTransform: "uppercase",
            }}
          >
            {copy.tags}
          </div>
        </div>
        <div
          style={{
            background: "linear-gradient(90deg, #C6A15B, rgba(198,161,91,0))",
            display: "flex",
            height: 1,
            position: "relative",
            width: "100%",
          }}
        />
      </div>
    ),
    chineseFont ? {
      ...socialImageSize,
      fonts: [{ name: "Noto Sans SC", data: chineseFont, weight: 400 }],
    } : socialImageSize,
  );
}
