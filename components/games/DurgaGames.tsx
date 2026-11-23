"use client";
// Arc 3 (Durga vs Mahishasura) formats, plus two "any arc" formats used in every level:
// Right or Wrong? (judge) and Missing Number (gap).
import { useEffect, useMemo, useState } from "react";
import { ItemArt } from "@/components/Art";
import { LionArt, LotusArt } from "@/components/Cast";
import type { Item } from "@/content/quests";
import { ask, sayNumber, sfx } from "@/lib/audio";
import { P } from "@/lib/phrases";
import { NumberChoices, Progress, Scattered, emptyResult, merge, shuffle, type Result } from "./common";
import { NOUN } from "./BattleGames";

type Done = (r: Result) => void;

function useRounds(total: number, onDone: Done) {
  const [i, setI] = useState(0);
  const [res, setRes] = useState<Result>(emptyResult());
  const next = (firstTry: boolean, recovered: boolean) => {
    const r = merge(res, { tries: 1, correct: firstTry ? 1 : 0, triedAgain: recovered });
    setRes(r);
    if (i + 1 >= total) onDone(r);
    else setI(i + 1);
  };
  return { i, next };
}

/* ---------- Right or Wrong? Someone makes a claim; Medhu judges it. ---------- */
export function JudgeGame({ item, rounds, onDone }: { item: Item; rounds: [number, number][]; onDone: Done }) {
  const { i, next } = useRounds(rounds.length, onDone);
  const [n, claim] = rounds[i];
  const truth = n === claim;
  const [phase, setPhase] = useState<"judge" | "fix" | "done">("judge");
  const [missed, setMissed] = useState(false);
  const [bad, setBad] = useState<"yes" | "no" | null>(null);
  useEffect(() => { setPhase("judge"); setMissed(false); setBad(null); ask(P.judgeQ); }, [i]);
  const pick = (yes: boolean) => {
    if (phase !== "judge") return;
    if (yes === truth) {
      sfx.right();
      if (truth) { setPhase("done"); setTimeout(() => sayNumber(n), 250); setTimeout(() => next(!missed, missed), 1400); }
      else setPhase("fix");
    } else { sfx.wrong(); setMissed(true); setBad(yes ? "yes" : "no"); setTimeout(() => setBad(null), 700); }
  };
  return (
    <div className="fade-in" key={i}>
      <Progress total={rounds.length} at={i} />
      <div className="speech-big pop">&quot;There are <b>{claim}</b> {NOUN[item][1]}!&quot;</div>
      <div className="stage" style={{ padding: 0 }}><Scattered n={n} item={item} seed={i * 7 + n} size={44} /></div>
      {phase === "judge" && (
        <div className="row" style={{ marginTop: 14, gap: 12 }}>
          <button className={`btn big-yes ${bad === "yes" ? "shake" : ""}`} style={{ flex: 1 }} onClick={() => pick(true)}>✓ Right</button>
          <button className={`btn big-no ${bad === "no" ? "shake" : ""}`} style={{ flex: 1 }} onClick={() => pick(false)}>✗ Wrong</button>
        </div>
      )}
      {phase === "fix" && (
        <>
          <p className="big center" style={{ color: "#2e9d5b" }}>Yes, wrong! So how many?</p>
          <NumberChoices key={i} answer={n} seed={i + 61} onAnswer={(a, b) => next(a && !missed, b || missed)} />
        </>
      )}
      {phase === "done" && <p className="big center pop" style={{ color: "#2e9d5b" }}>Right! There are {n}.</p>}
    </div>
  );
}

/* ---------- Missing number on a path ---------- */
export function GapGame({ rounds, onDone }: { rounds: [number, number, number][]; onDone: Done }) {
  const { i, next } = useRounds(rounds.length, onDone);
  const [start, step, hole] = rounds[i];
  const seq = Array.from({ length: 5 }, (_, k) => start + k * step);
  const answer = seq[hole];
  const [done, setDone] = useState(false);
  useEffect(() => { setDone(false); ask(P.gapQ); }, [i]);
  return (
    <div className="fade-in" key={i}>
      <Progress total={rounds.length} at={i} />
      <p className="big center">{step > 0 ? "Which number is missing?" : "Counting DOWN! Which is missing?"}</p>
      <div className="numpath">
        {seq.map((n, k) => (
          <div key={k} className={`numstone ${k === hole ? (done ? "filled" : "hole") : ""}`} style={{ animationDelay: `${k * 0.08}s` }}>
            {k === hole && !done ? "?" : n}
          </div>
        ))}
      </div>
      <NumberChoices key={i} answer={answer} seed={i + 71} onAnswer={(a, b) => { setDone(true); setTimeout(() => next(a, b), 600); }}
        explain={<p className="center" style={{ fontWeight: 800 }}>Say them out loud: {seq.map((n, k) => (k === hole ? "...?" : n)).join(", ")}. {step > 0 ? `After ${seq[Math.max(0, hole - 1)]} comes...` : `Going down from ${seq[Math.max(0, hole - 1)]}...`}</p>} />
    </div>
  );
}

/* ---------- Lion Run: put a number on the 0-10 or 0-20 line ---------- */
export function PlaceGame({ max, rounds, onDone }: { max: 10 | 20; rounds: number[]; onDone: Done }) {
  const { i, next } = useRounds(rounds.length, onDone);
  const n = rounds[i];
  const [tap, setTap] = useState<number | null>(null);
  const [missed, setMissed] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => { setTap(null); setMissed(false); setOk(false); ask(P.placeQ(n)); }, [i, n]);
  const slack = max === 20 ? 1 : 0;
  const ticks = Array.from({ length: max + 1 }, (_, k) => k);
  const labels = max === 20 ? [0, 5, 10, 15, 20] : [0, 5, 10];
  return (
    <div className="fade-in" key={i}>
      <Progress total={rounds.length} at={i} />
      <p className="big center">Where does <span style={{ color: "#f28c28" }}>{n}</span> go?</p>
      <div className="numline">
        <div className="lion-runner" style={{ left: `${((ok ? n : tap ?? 0) / max) * 100}%` }}><LionArt size={70} /></div>
        <div className="track" />
        {ticks.map((k) => (
          <button key={k} className={`tick ${labels.includes(k) ? "major" : ""} ${ok && k === n ? "goal" : ""} ${!ok && tap === k ? "miss" : ""}`} style={{ left: `${(k / max) * 100}%` }}
            onClick={() => {
              if (ok) return;
              setTap(k);
              if (Math.abs(k - n) <= slack) { setOk(true); sfx.right(); setTimeout(() => sayNumber(n), 300); setTimeout(() => next(!missed, missed), 1700); }
              else { sfx.wrong(); setMissed(true); }
            }}>
            <span>{labels.includes(k) || (ok && k === n) ? k : ""}</span>
          </button>
        ))}
      </div>
      {!ok && tap !== null && <div className="explain fade-in"><div className="explain-title">Think about it</div><p className="center" style={{ fontWeight: 800, margin: 0 }}>{n} is {n > tap ? "BIGGER" : "SMALLER"} than {tap}. Go {n > tap ? "right →" : "← left"}! {max === 20 ? `Is it nearer 0, 10 or 20?` : ""}</p></div>}
      {ok && <p className="big center pop" style={{ color: "#2e9d5b" }}>Yes! {n} lives there.</p>}
    </div>
  );
}

/* ---------- Count the corners ---------- */
const POLY: Record<string, [number, number][]> = {
  triangle: [[50, 8], [92, 86], [8, 86]],
  square: [[14, 14], [86, 14], [86, 86], [14, 86]],
  rectangle: [[4, 28], [96, 28], [96, 76], [4, 76]],
  pentagon: [[50, 6], [94, 38], [77, 90], [23, 90], [6, 38]],
  hexagon: [[28, 8], [72, 8], [94, 50], [72, 92], [28, 92], [6, 50]],
  circle: [],
};
export function CornersGame({ rounds, onDone }: { rounds: string[]; onDone: Done }) {
  const { i, next } = useRounds(rounds.length, onDone);
  const shape = rounds[i];
  const pts = POLY[shape] ?? [];
  const [hit, setHit] = useState<number[]>([]);
  useEffect(() => { setHit([]); ask(P.cornersQ); }, [i]);
  const color = ["#e2245a", "#2f6fd6", "#2e9d5b", "#f28c28", "#7b5ea8"][i % 5];
  const ready = hit.length === pts.length;
  return (
    <div className="fade-in" key={i}>
      <Progress total={rounds.length} at={i} />
      <p className="big center">{pts.length === 0 ? "How many corners?" : ready ? "How many corners?" : "Tap every corner!"}</p>
      <div className="stage" style={{ padding: 10 }}>
        <svg width="220" height="200" viewBox="-6 -6 112 104" style={{ pointerEvents: "auto", overflow: "visible" }}>
          {shape === "circle" ? <circle cx="50" cy="48" r="42" fill={color} /> : <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={color} stroke="white" strokeWidth="3" strokeLinejoin="round" />}
          {pts.map(([x, y], k) => (
            <g key={k} style={{ cursor: "pointer" }} onClick={() => { if (!hit.includes(k)) { setHit([...hit, k]); sfx.tap(); sayNumber(hit.length + 1); } }}>
              <circle cx={x} cy={y} r="11" fill={hit.includes(k) ? "#2e9d5b" : "white"} stroke="#2b2118" strokeWidth="2.5" className={hit.includes(k) ? "" : "pulse-dot"} />
              {hit.includes(k) && <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="900" fill="white">{hit.indexOf(k) + 1}</text>}
            </g>
          ))}
        </svg>
      </div>
      {ready && <NumberChoices key={i} answer={pts.length} seed={i + 81} onAnswer={next} explain={<p className="center" style={{ fontWeight: 800 }}>{pts.length === 0 ? "A circle is round all the way. No corners!" : `Look at the green dots. Count them: ${pts.map((_, k) => k + 1).join(", ")}.`}</p>} />}
    </div>
  );
}

/* ---------- Where is the lion? (position words) ---------- */
export type Where = "on" | "under" | "next to" | "behind" | "in front of";
export function Chowki({ where, size = 104 }: { where: Where; size?: number }) {
  // A low wooden table and the lion, placed by `where`.
  const lion = { on: { x: 24, y: -10, s: 0.5 }, under: { x: 26, y: 50, s: 0.38 }, "next to": { x: 56, y: 46, s: 0.42 }, behind: { x: 30, y: 16, s: 0.4 }, "in front of": { x: 16, y: 44, s: 0.56 } }[where];
  const lionSvg = (
    <g transform={`translate(${lion.x} ${lion.y}) scale(${lion.s})`} opacity={where === "behind" ? 0.9 : 1}>
      <ellipse cx="70" cy="70" rx="40" ry="22" fill="#f2b544" />
      <circle cx="30" cy="50" r="30" fill="#a8641a" /><circle cx="30" cy="52" r="20" fill="#f6c25a" />
      <circle cx="23" cy="48" r="3" fill="#2b2118" /><circle cx="37" cy="48" r="3" fill="#2b2118" />
      <rect x="50" y="80" width="10" height="20" rx="5" fill="#e9a636" /><rect x="86" y="80" width="10" height="20" rx="5" fill="#e9a636" />
    </g>
  );
  const table = (
    <g>
      <rect x="10" y="40" width="80" height="10" rx="3" fill="#a0612b" />
      <rect x="10" y="38" width="80" height="4" rx="2" fill="#c47d3c" />
      <rect x="14" y="50" width="7" height="40" fill="#7a4a24" /><rect x="79" y="50" width="7" height="40" fill="#7a4a24" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect x="0" y="88" width="100" height="12" fill="#d9c08f" />
      {where === "behind" ? <>{lionSvg}{table}</> : <>{table}{lionSvg}</>}
    </svg>
  );
}
export function WhereGame({ rounds, onDone }: { rounds: Where[]; onDone: Done }) {
  const { i, next } = useRounds(rounds.length, onDone);
  const target = rounds[i];
  const opts = useMemo(() => {
    const all: Where[] = ["on", "under", "next to", "behind", "in front of"];
    return shuffle([target, ...shuffle(all.filter((w) => w !== target), i + 2).slice(0, 2)], i + 9);
  }, [target, i]);
  const [wrong, setWrong] = useState<Where[]>([]);
  const [done, setDone] = useState(false);
  useEffect(() => { setWrong([]); setDone(false); ask(P.whereQ(target)); }, [i, target]);
  return (
    <div className="fade-in" key={i}>
      <Progress total={rounds.length} at={i} />
      <p className="big center">Find the lion <span style={{ color: "#f28c28" }}>{target.toUpperCase()}</span> the table!</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {opts.map((w) => {
          const state = done && w === target ? "right" : wrong.includes(w) ? "wrong" : "";
          return (
            <button key={w} className={`plate ${state}`} style={{ minHeight: 0, minWidth: 0, width: "100%", padding: 4 }} onClick={() => {
              if (done) return;
              if (w === target) { setDone(true); sfx.right(); setTimeout(() => next(wrong.length === 0, wrong.length > 0), 1300); }
              else { sfx.wrong(); setWrong([...wrong, w]); }
            }}>
              {state && <span className="mark">{state === "right" ? "✓" : "✗"}</span>}
              <Chowki where={w} size={92} />
              {wrong.includes(w) && <span className="plate-note">This is {w}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Sort the gifts: tap everything that fits the rule ---------- */
type Thing = { kind: "lotus" | "diya"; color: "pink" | "blue" | "yellow" };
const TINT: Record<Thing["color"], string> = { pink: "#f06292", blue: "#5b8fd6", yellow: "#f2c230" };
export function SortGame({ rounds, onDone }: { rounds: string[]; onDone: Done }) {
  const { i, next } = useRounds(rounds.length, onDone);
  const rule = rounds[i];
  const things = useMemo<Thing[]>(() => {
    const kinds: Thing["kind"][] = ["lotus", "diya"]; const colors: Thing["color"][] = ["pink", "blue", "yellow"];
    const out: Thing[] = [];
    for (let k = 0; k < 9; k++) out.push({ kind: kinds[(k * 7 + i) % 2], color: colors[(k * 5 + i * 2) % 3] });
    return shuffle(out, i + 13);
  }, [i]);
  const fits = (t: Thing) => t.kind === rule || t.color === rule;
  const goal = things.filter(fits).length;
  const [hit, setHit] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const [missed, setMissed] = useState(false);
  useEffect(() => { setHit([]); setMissed(false); ask(P.sortQ(rule)); }, [i, rule]);
  const label = rule === "lotus" ? "LOTUSES" : rule === "diya" ? "DIYAS" : `${rule.toUpperCase()} ones`;
  return (
    <div className="fade-in" key={i}>
      <Progress total={rounds.length} at={i} />
      <p className="big center">Tap all the <span style={{ color: rule in TINT ? TINT[rule as Thing["color"]] : "#f28c28" }}>{label}</span>!</p>
      <div className="stage" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, padding: 12 }}>
        {things.map((t, k) => (
          <button key={k} className={bad === k ? "shake" : ""} onClick={() => {
            if (hit.includes(k) || hit.length === goal) return;
            if (fits(t)) {
              const h = [...hit, k]; setHit(h); sfx.tap(); sayNumber(h.length);
              if (h.length === goal) { sfx.right(); setTimeout(() => next(!missed, missed), 1300); }
            } else { sfx.wrong(); setMissed(true); setBad(k); setTimeout(() => setBad(null), 600); }
          }} style={{ border: 0, borderRadius: 16, padding: 6, background: hit.includes(k) ? "#dff3e5" : bad === k ? "#fde0e0" : "transparent", outline: hit.includes(k) ? "3px solid #2e9d5b" : "none", cursor: "pointer" }}>
            {t.kind === "lotus" ? <LotusArt size={50} color={TINT[t.color]} /> : <ItemArt item="diya" size={50} color={TINT[t.color]} />}
          </button>
        ))}
      </div>
      {hit.length === goal && <p className="big center pop" style={{ color: "#2e9d5b" }}>All {goal} found!</p>}
    </div>
  );
}

/* ---------- How many more do we need? (missing part) ---------- */
export function NeedGame({ item, rounds, onDone }: { item: Item; rounds: [number, number][]; onDone: Done }) {
  const { i, next } = useRounds(rounds.length, onDone);
  const [total, have] = rounds[i];
  const [done, setDone] = useState(false);
  useEffect(() => { setDone(false); ask(P.needQ(total)); }, [i, total]);
  return (
    <div className="fade-in" key={i}>
      <Progress total={rounds.length} at={i} />
      <p className="big center">We need <span style={{ color: "#f28c28" }}>{total}</span>. How many MORE?</p>
      <div className="stage" style={{ gap: 6, padding: 12 }}>
        {Array.from({ length: total }, (_, k) => (
          <div key={k} className={k >= have ? "slot-empty" : ""} style={{ width: 52, height: 52, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: k < have ? "white" : done ? "#dff3e5" : "rgba(255,255,255,.4)" }}>
            {(k < have || done) && <span className={k >= have ? "pop" : ""}><ItemArt item={item} size={40} /></span>}
          </div>
        ))}
      </div>
      <p className="center muted" style={{ fontWeight: 700 }}>{have} here. Empty spots need filling!</p>
      <NumberChoices key={i} answer={total - have} seed={i + 91} onAnswer={(a, b) => { setDone(true); setTimeout(() => next(a, b), 900); }}
        explain={<p className="center" style={{ fontWeight: 800 }}>Count on from {have}: {Array.from({ length: total - have }, (_, k) => have + k + 1).join(", ")}. How many numbers did you say?</p>} />
    </div>
  );
}
