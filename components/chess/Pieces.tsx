// Classic chess pieces (our own simple Staunton-style drawings), big and clear for small eyes.
// White = Lord Ram's army, black = Ravan's army; the mythology lives in the story, not the pieces.
import type { Color, Kind } from "@/lib/chess";

const INK = { w: { fill: "#fdf6e8", line: "#2b2118", detail: "#2b2118" }, b: { fill: "#342e3a", line: "#0f0c12", detail: "#e8dcc8" } };

const BASE = "M20 92 H80 Q82 92 81 88 L78 82 H22 L19 88 Q18 92 20 92 Z";

function Shape({ k, c }: { k: Kind; c: Color }) {
  const t = INK[c];
  const P = { fill: t.fill, stroke: t.line, strokeWidth: 3.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const D = { fill: "none", stroke: t.detail, strokeWidth: 2.6, strokeLinecap: "round" as const };
  switch (k) {
    case "P":
      return <>
        <path {...P} d="M36 80 Q42 66 41 52 H59 Q58 66 64 80 Z" />
        <ellipse {...P} cx="50" cy="50" rx="15" ry="5" />
        <circle {...P} cx="50" cy="32" r="13" />
      </>;
    case "R":
      return <>
        <path {...P} d="M30 80 L35 44 H65 L70 80 Z" />
        <path {...P} d="M27 44 V20 H37 V28 H45 V20 H55 V28 H63 V20 H73 V44 Z" />
        <path {...D} d="M33 44 H67 M32 72 H68" />
      </>;
    case "B":
      return <>
        <path {...P} d="M33 80 Q45 72 41 60 H59 Q55 72 67 80 Z" />
        <ellipse {...P} cx="50" cy="58" rx="16" ry="5" />
        <path {...P} d="M50 16 C66 28 68 44 59 54 H41 C32 44 34 28 50 16 Z" />
        <circle {...P} cx="50" cy="12" r="5" />
        <path {...D} d="M56 30 L46 42" />
      </>;
    case "N":
      return <>
        <path {...P} d="M32 82 C30 66 40 58 47 50 C40 53 32 55 26 50 C21 45 24 38 31 34 C38 28 42 20 44 12 L51 19 C67 21 77 35 77 54 C77 66 73 74 71 82 Z" />
        <circle cx="45" cy="30" r="3" fill={t.detail} />
        <path {...D} d="M30 46 L33 44 M58 24 C64 32 68 42 68 56" />
      </>;
    case "Q":
      return <>
        <path {...P} d="M30 80 Q36 74 33 68 H67 Q64 74 70 80 Z" />
        <path {...P} d="M33 68 L20 30 L36 50 L35 20 L46 46 L50 14 L54 46 L65 20 L64 50 L80 30 L67 68 Z" />
        {[[20, 28], [35, 18], [50, 11], [65, 18], [80, 28]].map(([x, y]) => <circle key={x} {...P} cx={x} cy={y} r="4.5" />)}
        <path {...D} d="M34 62 H66" />
      </>;
    case "K":
      return <>
        <path {...P} d="M30 80 Q36 74 33 68 H67 Q64 74 70 80 Z" />
        <path {...P} d="M33 68 L27 44 Q22 30 37 29 Q46 29 50 37 Q54 29 63 29 Q78 30 73 44 L67 68 Z" />
        <path {...P} d="M46 6 H54 V14 H61 V21 H54 V32 H46 V21 H39 V14 H46 Z" />
        <path {...D} d="M33 58 H67 M50 38 V58" />
      </>;
  }
}

/** One chess piece, drawn on a transparent background. */
export function PieceArt({ c, k, size = 48 }: { c: Color; k: Kind; size?: number }) {
  const t = INK[c];
  return (
    <div className={`piece piece-${c}`} style={{ width: size, height: size }} aria-label={`${c === "w" ? "white" : "black"} ${k}`}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 3px 2px rgba(0,0,0,.28))" }}>
        <path d={BASE} fill={t.fill} stroke={t.line} strokeWidth="3.2" strokeLinejoin="round" />
        <Shape k={k} c={c} />
      </svg>
    </div>
  );
}

export function LaddooArt({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-label="laddoo">
      <ellipse cx="20" cy="34" rx="12" ry="3" fill="rgba(0,0,0,.15)" />
      <circle cx="20" cy="20" r="13" fill="#f5a623" stroke="#c97b0e" strokeWidth="1.5" />
      {[[14, 15], [24, 13], [19, 22], [27, 22], [13, 25], [22, 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#ffd27a" />)}
      <path d="M12 12 Q18 7 25 9" stroke="#ffe3a8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function RockArt({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-label="rock">
      <path d="M5 32 Q4 18 14 12 Q22 6 30 12 Q38 18 35 32 Z" fill="#8d8d8d" stroke="#5f5f5f" strokeWidth="2" />
      <path d="M12 18 Q16 14 20 16" stroke="#b5b5b5" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M22 26 L28 22" stroke="#6f6f6f" strokeWidth="2" />
    </svg>
  );
}
