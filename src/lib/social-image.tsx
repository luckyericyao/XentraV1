import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { decisionStrands } from "@/lib/decision-mark";
import { homeIdentity, socialImageSize } from "@/lib/site-meta";

type Locale = keyof typeof homeIdentity;
type Kind = "home" | "letter";

const letters = {
  en: {
    eyebrow: "Founder Letter / 01",
    lines: ["A company should become", "more trusted as it grows."],
    date: "13 Aug 2026",
  },
  zh: {
    eyebrow: "创始人手记 / 01",
    lines: ["一家公司，", "应该在变大以后，", "更值得信任。"],
    date: "2026.08.13",
  },
};

const colors = ["#aec1d6", "#dfc08b", "#b7c6af"];

function CoverMark() {
  return (
    <svg width="448" height="374" viewBox="0 0 520 434" fill="none">
      <circle cx="260" cy="217" r="185" stroke="#5f5646" />
      <circle cx="260" cy="217" r="192" stroke="#9d875e" strokeDasharray="1 11.06" strokeWidth="4" />
      <path d="M15 217H505M260 10V424M66 30V404M454 30V404" stroke="#64583e" strokeDasharray="2 5" />
      <path d={decisionStrands} transform="translate(0 434) scale(1 -1)" stroke="#98aabe" strokeWidth=".9" />
      <path d={decisionStrands} stroke="#e3c188" strokeWidth=".95" />
      <circle cx="260" cy="217" r="11" fill="#101214" stroke="#d8bc84" />
      <circle cx="260" cy="217" r="4" fill="#efce8e" />
      {[78, 217, 356].map((y, index) => <circle key={y} cx="454" cy={y} r="5" fill={colors[index]} />)}
    </svg>
  );
}

async function coverFonts(locale: Locale, kind: Kind) {
  const font = async (name: string, file: string) => ({
    name,
    data: await readFile(join(process.cwd(), "src/app/fonts", file)),
    weight: 400 as const,
  });
  return Promise.all([
    font("Instrument", "instrument-sans-social.ttf"),
    locale === "zh"
      ? font("Noto", kind === "letter" ? "noto-sans-sc-letter.ttf" : "noto-sans-sc-social.ttf")
      : font("Newsreader", "newsreader-social.ttf"),
  ]);
}

export async function createSocialImage(locale: Locale = "en", kind: Kind = "home") {
  const zh = locale === "zh";
  const letter = kind === "letter";
  const identity = homeIdentity[locale];
  const copy = letters[locale];
  const lines = letter ? copy.lines : identity.lines;
  const fonts = await coverFonts(locale, kind);

  return new ImageResponse(
    <div style={{
      ...socialImageSize, display: "flex", flexDirection: "column", padding: "48px 64px",
      background: "radial-gradient(circle at 15% 0%, #242019, #090b0d 65%)",
      color: "#f2efe8", fontFamily: "Instrument", justifyContent: "space-between",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
          <path d="M5 6H35L24 20L35 34H5L16 20Z" stroke="#f2efe8" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="20" cy="20" r="3" fill="#d6b272" />
        </svg>
        <div style={{ fontSize: 28, letterSpacing: 5 }}>XENTRA</div>
      </div>
      <div style={{ display: "flex", position: "absolute", right: 40, top: 94 }}>
        <CoverMark />
      </div>
      <div style={{ display: "flex", flexDirection: "column", width: 670 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 30 }}>
          <div style={{ width: 40, height: 1, backgroundColor: "#d9b775" }} />
          <div style={{ color: "#d9b775", fontSize: 19, letterSpacing: 2, textTransform: zh ? "none" : "uppercase" }}>
            {letter ? copy.eyebrow : identity.positioning}
          </div>
        </div>
        <div style={{
          display: "flex", flexDirection: "column", fontFamily: zh ? "Noto" : "Newsreader",
          fontSize: zh ? (letter ? 60 : 80) : (letter ? 54 : 60),
          lineHeight: zh ? 1.18 : 1.12, letterSpacing: zh ? 0 : -1.5,
        }}>
          {lines.map((line) => <div key={line} style={{ display: "flex" }}>{line}</div>)}
        </div>
      </div>
      <div style={{
        display: "flex", borderTop: "1px solid #544b3b", paddingTop: 28,
        fontSize: 24, color: "#dedad1", alignItems: "center", justifyContent: "space-between",
      }}>
        {letter ? (
          <div style={{ fontSize: 22, color: "#d9b775", letterSpacing: 2 }}>{copy.date}</div>
        ) : identity.sectors.map((sector, index) => (
          <div key={sector} style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 18, color: colors[index] }}>{`0${index + 1}`}</div>
            <div>{sector}</div>
          </div>
        ))}
      </div>
    </div>,
    { ...socialImageSize, fonts },
  );
}
