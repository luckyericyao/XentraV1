// One multi-segment path for all 37 strokes. Reuse the geometry in the
// homepage SVG and raster covers without serializing dozens of React nodes.
export const decisionStrands = Array.from({ length: 37 }, (_, index) => {
  const t = index / 36;
  const y = 32 + 92 * t;
  const coords = [66, y, 283 - 147 * t, y + 3, 234 + 105 * t, 434 - y, 454, 434 - y]
    .map((value) => Math.round(value * 100) / 100);
  return `M${coords.slice(0, 2).join(" ")}C${coords.slice(2).join(" ")}`;
}).join("");
