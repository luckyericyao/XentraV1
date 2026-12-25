import { decisionStrands } from "@/lib/decision-mark";

export function DecisionGraph() {
  return (
    <svg viewBox="0 0 520 434" fill="none" aria-hidden="true" className="decision-graph">
      <defs>
        <linearGradient id="brassLine" x2="1" y2="0.7">
          <stop stopColor="#8a6733" />
          <stop offset=".38" stopColor="#edcb8a" />
          <stop offset=".62" stopColor="#ffedc8" />
          <stop offset="1" stopColor="#b1884e" />
        </linearGradient>
        <path id="strands" strokeWidth=".75" d={decisionStrands} />
      </defs>
      <g stroke="#c7ad7e" strokeWidth=".7">
        <circle cx="260" cy="217" r="185" opacity=".25" />
        <circle cx="260" cy="217" r="192" opacity=".55" strokeDasharray="1 11.06" strokeWidth="4" />
        <path d="M15 217H505M260 10V424M66 30V404M454 30V404" opacity=".27" strokeDasharray="2 5" />
      </g>
      <use href="#strands" transform="translate(0 434) scale(1 -1)" stroke="#a7b3c3" opacity=".65" />
      <use href="#strands" stroke="url(#brassLine)" opacity=".9" />
      <path d="M66 78H129M391 78H454M66 356H129M391 356H454" stroke="#ebd4a7" opacity=".48" />
      {[78, 217, 356].map((y, i) => (
        <g key={y} data-node={i + 1} fill={["#a7b3c3", "#dcba7a", "#a3b1a1"][i]}>
          <circle className="decision-ring" cx="454" cy={y} r="11" fill="none" stroke="currentColor" />
          <circle cx="454" cy={y} r="4" />
          <text x="472" y={y + 4} fontSize="12" letterSpacing="1">0{i + 1}</text>
        </g>
      ))}
      <circle cx="260" cy="217" r="11" fill="#101214" stroke="#d8bc84" />
      <circle cx="260" cy="217" r="4" fill="#efce8e" />
    </svg>
  );
}
