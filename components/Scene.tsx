import { DurgaArt, GaneshaArt, HanumanArt, LionArt, MahishaArt, KaaluArt, MooshakArt, RamArt, RavanArt, SpeedLines, Toran, WebArt } from "@/components/Cast";
import { ItemArt } from "@/components/Art";
import type { Scene as SceneSpec } from "@/content/quests";

const BG: Record<SceneSpec["bg"], { sky: string; ground: string }> = {
  feast: { sky: "linear-gradient(#ffe3b8, #fff4e2)", ground: "#e9b872" },
  temple: { sky: "linear-gradient(#bfe3ff, #eaf6ff)", ground: "#d9c08f" },
  night: { sky: "linear-gradient(#1f2a5a, #3b4a8a)", ground: "#2c335c" },
  kitchen: { sky: "linear-gradient(#fff3c4, #fffaf0)", ground: "#d7a86e" },
  sky: { sky: "linear-gradient(#9fd4ff, #e5f4ff)", ground: "#9bd38b" },
  sea: { sky: "linear-gradient(#ffd7a8, #bfe6ff)", ground: "#3b8fd0" },
  lanka: { sky: "linear-gradient(#ff9e7a, #ffd6a8)", ground: "#c7a15a" },
  camp: { sky: "linear-gradient(#bfe3ff, #f1fbff)", ground: "#7cbf6a" },
  forest: { sky: "linear-gradient(#bdf0d0, #effbe9)", ground: "#4f9e4f" },
  kailash: { sky: "linear-gradient(#a9c8ff, #f2f7ff)", ground: "#e9f1fb" },
  fort: { sky: "linear-gradient(#7b5ea8, #e5a1a1)", ground: "#7a6a5a" },
};

function Backdrop({ bg }: { bg: SceneSpec["bg"] }) {
  if (bg === "feast") {
    return (
      <>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0 }}><Toran /></div>
        {[12, 88].map((x) => (
          <div key={x} style={{ position: "absolute", left: `${x}%`, bottom: "22%", transform: "translateX(-50%)" }} className="flicker"><ItemArt item="diya" size={30} /></div>
        ))}
      </>
    );
  }
  if (bg === "temple") {
    return (
      <svg style={{ position: "absolute", right: "4%", bottom: "20%" }} width="130" height="120" viewBox="0 0 130 120" aria-hidden="true">
        <path d="M65 4 L66 0 L67 4 M65 4 Q40 40 38 70 L92 70 Q90 40 65 4 Z" fill="#f28c28" />
        <path d="M60 4 L74 4 L67 -6 Z" fill="#d64545" />
        <rect x="20" y="70" width="90" height="46" fill="#f6b26b" />
        <rect x="52" y="84" width="26" height="32" rx="13" fill="#8a3f15" />
        <path d="M16 70 H114" stroke="#c96a10" strokeWidth="4" />
      </svg>
    );
  }
  if (bg === "night") {
    return (
      <>
        <div style={{ position: "absolute", right: "10%", top: "10%", width: 34, height: 34, borderRadius: "50%", background: "#fff6c9", boxShadow: "0 0 24px #fff6c9" }} />
        {[[10, 15], [25, 30], [45, 12], [62, 26], [80, 40], [35, 45]].map(([x, y], k) => (
          <div key={k} className="twinkle" style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: 4, height: 4, borderRadius: "50%", background: "white", animationDelay: `${k * 0.3}s` }} />
        ))}
      </>
    );
  }
  if (bg === "sea") {
    return (
      <>
        <div style={{ position: "absolute", right: "8%", top: "10%", width: 40, height: 40, borderRadius: "50%", background: "#ffcf5a", boxShadow: "0 0 26px #ffcf5a" }} />
        <svg style={{ position: "absolute", left: 0, right: 0, bottom: "18%", width: "100%" }} height="34" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 Q25 6 50 20 T100 20 T150 20 T200 20 T250 20 T300 20 T350 20 T400 20 V34 H0 Z" fill="#5aa9e0" />
        </svg>
        <svg style={{ position: "absolute", right: "3%", bottom: "24%" }} width="90" height="60" viewBox="0 0 90 60" aria-hidden="true">
          <path d="M0 60 L10 30 L20 40 L34 10 L48 34 L60 18 L74 38 L90 60 Z" fill="#a0522d" opacity=".55" />
          <rect x="30" y="18" width="10" height="14" fill="#f2c230" opacity=".7" />
        </svg>
      </>
    );
  }
  if (bg === "lanka") {
    return (
      <svg style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: "20%" }} width="230" height="130" viewBox="0 0 230 130" aria-hidden="true">
        {[20, 70, 120, 170].map((x, k) => (
          <g key={x}>
            <rect x={x} y={k % 2 ? 40 : 20} width="40" height={k % 2 ? 90 : 110} fill="#e0a526" stroke="#a87410" strokeWidth="2" />
            <path d={`M${x - 4} ${k % 2 ? 40 : 20} L${x + 20} ${k % 2 ? 14 : -6} L${x + 44} ${k % 2 ? 40 : 20} Z`} fill="#c0392b" />
            <rect x={x + 14} y={k % 2 ? 70 : 54} width="12" height="16" rx="6" fill="#7b1f3a" />
          </g>
        ))}
      </svg>
    );
  }
  if (bg === "camp") {
    return (
      <>
        {[10, 80].map((x) => (
          <svg key={x} style={{ position: "absolute", left: `${x}%`, bottom: "20%", transform: "translateX(-50%)" }} width="70" height="58" viewBox="0 0 70 58" aria-hidden="true">
            <path d="M35 2 L68 56 H2 Z" fill="#f28c28" stroke="#c96a10" strokeWidth="2" />
            <path d="M35 22 L46 56 H24 Z" fill="#8a3f15" />
          </svg>
        ))}
        <div style={{ position: "absolute", left: "48%", top: "6%", width: 6, height: 50, background: "#8a3f15" }} />
        <div className="sway" style={{ position: "absolute", left: "calc(48% + 6px)", top: "6%", width: 40, height: 26, background: "#f28c28", clipPath: "polygon(0 0, 100% 50%, 0 100%)" }} />
      </>
    );
  }
  if (bg === "forest") {
    return (
      <>
        {[6, 24, 70, 90].map((x, k) => (
          <svg key={x} className="sway-slow" style={{ position: "absolute", left: `${x}%`, bottom: "18%", transform: "translateX(-50%)", animationDelay: `${k * 0.7}s` }} width={k % 2 ? 70 : 90} height={k % 2 ? 100 : 130} viewBox="0 0 90 130" aria-hidden="true">
            <rect x="38" y="80" width="14" height="50" fill="#7a4a24" />
            <circle cx="45" cy="50" r="34" fill="#3f8f45" /><circle cx="28" cy="66" r="20" fill="#4fa452" /><circle cx="62" cy="66" r="20" fill="#4fa452" />
            <circle cx="36" cy="40" r="10" fill="#6cc06a" opacity=".7" />
          </svg>
        ))}
      </>
    );
  }
  if (bg === "kailash") {
    return (
      <svg style={{ position: "absolute", left: 0, right: 0, bottom: "18%", width: "100%" }} height="150" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 150 L80 60 L130 100 L210 10 L290 90 L340 50 L400 110 V150 Z" fill="#8fa9d6" />
        <path d="M185 40 L210 10 L235 40 L222 34 L210 44 L198 34 Z M66 76 L80 60 L94 76 L80 72 Z M328 62 L340 50 L352 62 L340 58 Z" fill="white" />
        <path d="M0 150 L60 110 L150 130 L250 100 L400 130 V150 Z" fill="#c4d6f2" />
      </svg>
    );
  }
  if (bg === "fort") {
    return (
      <svg style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: "20%" }} width="240" height="120" viewBox="0 0 240 120" aria-hidden="true">
        <rect x="20" y="40" width="200" height="80" fill="#5b4a7a" />
        {Array.from({ length: 10 }, (_, k) => <rect key={k} x={20 + k * 20} y="30" width="12" height="12" fill="#5b4a7a" />)}
        <rect x="100" y="70" width="40" height="50" rx="20" fill="#2e2440" />
        <rect x="40" y="10" width="30" height="110" fill="#4a3b6b" /><rect x="170" y="10" width="30" height="110" fill="#4a3b6b" />
        <circle cx="55" cy="40" r="5" fill="#ffcf5a" className="twinkle" /><circle cx="185" cy="40" r="5" fill="#ffcf5a" className="twinkle" />
      </svg>
    );
  }
  if (bg === "sky") {
    return (
      <>
        {[[8, 14, 70], [60, 8, 90], [35, 32, 60]].map(([x, y, w], k) => (
          <div key={k} className="drift" style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: w, height: w * 0.4, borderRadius: 99, background: "white", opacity: 0.9, animationDelay: `${k}s` }} />
        ))}
      </>
    );
  }
  return (
    <div style={{ position: "absolute", top: "14%", left: "8%", right: "8%", height: 10, background: "#b5835a", borderRadius: 6 }}>
      {[10, 40, 70].map((x) => <div key={x} style={{ position: "absolute", left: `${x}%`, bottom: 10, width: 26, height: 30, borderRadius: "40% 40% 30% 30%", background: "#c0602a" }} />)}
    </div>
  );
}

export function SceneView({ scene, height = "var(--scene-h)" }: { scene: SceneSpec; height?: string }) {
  const bg = BG[scene.bg];
  const cast = scene.cast ?? [];
  const items = scene.items;
  const solo = cast.length === 1 && !!items && items.on !== "web";
  return (
    <div className="scene scene3d" style={{ position: "relative", height, background: bg.sky, borderRadius: 24, overflow: "hidden", border: "3px solid white", boxShadow: "0 6px 0 rgba(0,0,0,.06)" }}>
      <Backdrop bg={scene.bg} />
      <div className="scene-ground" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "22%", background: bg.ground }} />
      <div className="scene-sparkles" aria-hidden="true">{[12, 30, 52, 71, 88].map((x, k) => <i key={x} style={{ left: `${x}%`, animationDelay: `${k * 0.9}s` }} />)}</div>
      {scene.swing && (
        <div className="swing-in" style={{ position: "absolute", left: "6%", top: "12%" }}><SpeedLines /></div>
      )}
      {scene.web && (
        <div style={{ position: "absolute", left: "50%", top: "4%", transform: "translateX(-50%)" }}><div className="sway">
          <WebArt size={130}>
            {items && items.on === "web" && Array.from({ length: items.n }, (_, k) => {
              const a = (k / Math.max(items.n, 1)) * Math.PI * 2;
              return <g key={k} transform={`translate(${Math.cos(a) * 30 - 10} ${Math.sin(a) * 30 - 12})`}><path d="M10 0 C14 7 20 11 20 17 C20 22 15 24 10 24 C5 24 0 22 0 17 C0 11 6 7 10 0 Z" fill="#f6d38b" stroke="#c9963b" strokeWidth="1.5" /></g>;
            })}
          </WebArt>
        </div></div>
      )}
      {items && items.on !== "web" && (
        <div style={{ position: "absolute", left: solo ? (cast.includes("mooshak") ? "36%" : "66%") : "50%", bottom: "12%", transform: "translateX(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 2, width: cast.length > 1 ? "32%" : "46%", padding: "6px 8px", background: items.on === "plate" ? "rgba(255,255,255,.85)" : "transparent", borderRadius: 999 }}>
          {Array.from({ length: items.n }, (_, k) => <div key={k} className="pop" style={{ animationDelay: `${k * 0.08}s`, animationFillMode: "both" }}><ItemArt item={items.item} size={28} /></div>)}
        </div>
      )}
      {scene.big && (
        <div className="pop" style={{ position: "absolute", left: "50%", top: "10%", transform: "translateX(-50%)", fontSize: 46, zIndex: 2, background: "rgba(255,255,255,.85)", padding: "2px 16px", borderRadius: 20, fontWeight: 900, color: "#f28c28", textShadow: "0 4px 0 white, 0 0 0 white" }}>{scene.big}</div>
      )}
      {scene.kaalu && (
        <div className="kaalu-fly" style={{ position: "absolute", right: "6%", top: "8%", zIndex: 3 }}>
          <KaaluArt size={78} />
        </div>
      )}
      {(cast.includes("durga") || cast.includes("lion") || cast.includes("mahisha")) && (
        <div className="cast3d" style={{ position: "absolute", left: 0, right: 0, bottom: "3%", display: "flex", justifyContent: cast.length === 1 ? (items ? "flex-start" : "center") : "space-between", alignItems: "flex-end", padding: "0 3%", pointerEvents: "none" }}>
          {cast.includes("durga") && <div className="breathe"><DurgaArt size={cast.length > 2 ? 100 : 124} /></div>}
          {cast.includes("lion") && <div className="hop"><LionArt size={cast.length > 2 ? 104 : 130} /></div>}
          {cast.includes("mahisha") && <div className="stomp"><MahishaArt size={cast.length > 1 ? 130 : 160} /></div>}
        </div>
      )}
      {(cast.includes("ram") || cast.includes("hanuman") || cast.includes("ravan")) && (
        <div className="cast3d" style={{ position: "absolute", left: 0, right: 0, bottom: "3%", display: "flex", justifyContent: cast.length === 1 ? (items ? "flex-start" : "center") : "space-between", alignItems: "flex-end", padding: "0 3%", pointerEvents: "none" }}>
          {cast.includes("ram") && <div className="bob"><RamArt size={cast.length > 2 ? 92 : 112} /></div>}
          {cast.includes("hanuman") && <div className="hop"><HanumanArt size={cast.length > 2 ? 92 : 108} /></div>}
          {cast.includes("ravan") && <div className="bob"><RavanArt size={cast.length > 1 ? 140 : 180} /></div>}
        </div>
      )}
      {cast.includes("ganesha") && (
        <div style={{ position: "absolute", left: cast.length > 1 || solo ? "2%" : "50%", bottom: "4%", transform: cast.length > 1 || solo ? "none" : "translateX(-50%)" }}>
          <div className="bob"><GaneshaArt size={120} /></div>
        </div>
      )}
      {cast.includes("mooshak") && (
        <div style={{ position: "absolute", right: cast.length > 1 || solo ? "4%" : "auto", left: cast.length > 1 || solo ? "auto" : "50%", bottom: "6%", transform: cast.length > 1 || solo ? "none" : "translateX(-50%)" }}>
          <div className="hop"><MooshakArt size={86} mood={scene.mood} /></div>
        </div>
      )}
    </div>
  );
}
