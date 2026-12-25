import { homeIdentity } from "@/lib/site-meta";
import { NextResponse } from "next/server";

const chineseManifest = {
  name: "Xentra",
  short_name: "Xentra",
  description: homeIdentity.zh.description,
  start_url: "/zh",
  scope: "/zh",
  display: "standalone",
  background_color: "#070809",
  theme_color: "#070809",
  icons: [
    {
      src: "/favicon.svg",
      sizes: "any",
      type: "image/svg+xml",
    },
  ],
};

export function GET() {
  return NextResponse.json(chineseManifest, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
    },
  });
}
