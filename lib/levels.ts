// Turns a chapter's hand-written game into a 3-level session that is different every play:
//   Level 1 - the chapter's games, with fresh numbers at the chapter's own difficulty
//   Level 2 - the same games, harder (bigger numbers, closer comparisons, new question angles)
//             or, if Level 1 went badly, the same difficulty again with new numbers
//   Boss    - a mixed round: the chapter's skill at its hardest + Right-or-Wrong + Missing Number
// Aim: about 20 questions, which takes a 4-year-old 4-5 minutes on top of story, learn and Papa time.
import type { Game, Item, Quest, Where } from "@/content/quests";

export type Rng = () => number;
export function rng(seed: number): Rng {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const pickOne = <T,>(r: Rng, a: T[]) => a[Math.floor(r() * a.length)];
function distinct(r: Rng, count: number, make: () => number): number[] {
  const out: number[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 60) {
    const v = make();
    if (out[out.length - 1] !== v) out.push(v);
  }
  return out;
}
// Rounds within a part always rise in difficulty.
const rising = (a: number[]) => [...a].sort((x, y) => x - y);

const LAYOUT_MAX = { scatter: 6, dice: 6, frame5: 5, frame10: 10 } as const;

/** One part, re-rolled at a level (0 = chapter level, 1 = harder, 2 = hardest). */
export function vary(g: Game, lvl: number, r: Rng): Game {
  const n = Math.max(2, ("rounds" in g && Array.isArray(g.rounds) ? g.rounds.length : 2));
  switch (g.type) {
    case "count": {
      const top = Math.max(...g.rounds);
      return { ...g, rounds: rising(distinct(r, n, () => clamp(top - 2 + lvl * 2 + int(r, 0, 2), 2, 15))) };
    }
    case "flash":
    case "pick": {
      const max = LAYOUT_MAX[g.layout];
      const top = Math.max(...g.rounds);
      const lo = g.layout === "frame10" ? 5 : 1;
      return { ...g, rounds: rising(distinct(r, n, () => clamp(top - 2 + lvl + int(r, 0, 2), lo, max))) };
    }
    case "giveN":
    case "balloons":
    case "feed":
    case "conserve": {
      const top = Math.max(...g.rounds);
      const cap = g.type === "feed" ? 10 : 12;
      return { ...g, rounds: rising(distinct(r, n, () => clamp(top - 2 + lvl * 2 + int(r, 0, 2), 2, cap))) };
    }
    case "compare": {
      const top = Math.max(...g.rounds.flat());
      const rounds: [number, number][] = Array.from({ length: n }, (_, k) => {
        const big = clamp(top - 1 + lvl * 2 + int(r, 0, 2), 3, 12);
        const gap = Math.max(1, 3 - lvl - (k >= n - 1 ? 1 : 0));
        const small = Math.max(1, big - gap);
        return r() < 0.5 ? [big, small] : [small, big];
      });
      // From Level 2 on, flip the question to "less" sometimes - same skill, new angle.
      const ask = lvl >= 1 ? (r() < 0.5 ? "less" : "more") : g.ask;
      return { ...g, rounds, ask };
    }
    case "memory": {
      const len = clamp(g.rounds[0].length + lvl, 3, 6);
      const pool = [1, 2, 3, 4, 5, 6].sort(() => r() - 0.5).slice(0, len).sort();
      return { ...g, rounds: [pool] };
    }
    case "pattern": {
      const easy = [["red", "blue", "red", "blue"], ["yellow", "green", "yellow", "green", "yellow"], ["blue", "red", "blue", "red", "blue"]];
      const mid = [["red", "red", "blue", "red", "red"], ["green", "yellow", "yellow", "green", "yellow"], ["blue", "blue", "red", "blue", "blue", "red"]];
      const hard = [["red", "blue", "yellow", "red", "blue"], ["green", "green", "red", "green", "green"], ["yellow", "blue", "blue", "yellow", "blue", "blue", "yellow"]];
      const pool = [easy, mid, hard][clamp(lvl + (g.rounds.some((x) => new Set(x).size > 2 || x[0] === x[1]) ? 1 : 0), 0, 2)];
      return { ...g, rounds: Array.from({ length: n }, () => pickOne(r, pool)) };
    }
    case "shapes": {
      const all = ["circle", "triangle", "square", "rectangle"] as const;
      return { ...g, rounds: Array.from({ length: n }, () => pickOne(r, [...all])) };
    }
    case "hop": {
      const signs = Array.from(new Set(g.rounds.map(([, b]) => Math.sign(b))));
      const maxBy = Math.max(...g.rounds.map(([, b]) => Math.abs(b)));
      const base = [[2, 9], [6, 14], [10, 18]][clamp(lvl, 0, 2)];
      const rounds: [number, number][] = Array.from({ length: n }, () => {
        const sign = pickOne(r, signs);
        const by = g.mode === "tap" ? sign * clamp(int(r, 2, maxBy) + (lvl >= 1 ? 1 : 0), 2, 5) : sign;
        const from = clamp(int(r, base[0], base[1]), by < 0 ? Math.abs(by) : 0, 20 - Math.max(by, 0));
        return [from, by];
      });
      return { ...g, rounds: rounds.sort((a, b) => a[0] - b[0]) };
    }
    case "shield":
    case "need": {
      const total = Math.max(...g.rounds.map(([t]) => t));
      const T = lvl >= 2 && total <= 5 ? 6 : total;
      const rounds: [number, number][] = Array.from({ length: n }, (_, k) => {
        const hidden = clamp(1 + Math.floor(((k + lvl) / (n + 1)) * (T - 1)) + int(r, 0, 1), 1, T - 1);
        return [T, T - hidden];
      });
      return { ...g, rounds };
    }
    case "army": {
      const cap = Math.max(...g.rounds.map(([a, b]) => (g.op === "add" ? a + b : a)));
      const C = clamp(cap + lvl * 2, 3, 10);
      const rounds: [number, number][] = Array.from({ length: n }, (_, k) => {
        const tot = clamp(C - 2 + int(r, 0, 2) + (k === n - 1 ? 1 : 0), 3, 10);
        const b = clamp(int(r, 1, Math.min(4, tot - 1)), 1, tot - 1);
        return g.op === "add" ? [tot - b, b] : [tot, b];
      });
      return { ...g, rounds };
    }
    case "cards": {
      const top = Math.max(...g.rounds.flat());
      const hi = clamp(top + lvl * 3, 8, 20);
      const rounds: [number, number][] = Array.from({ length: n }, () => {
        const a = int(r, Math.max(1, hi - 10), hi);
        const gap = lvl >= 1 ? int(r, 1, 2) : int(r, 2, 5);
        const b = a - gap >= 1 ? a - gap : a + gap;
        return r() < 0.5 ? [a, b] : [b, a];
      });
      return { ...g, rounds };
    }
    case "size":
      return { ...g, rounds: Array.from({ length: n }, () => clamp(Math.max(...g.rounds) + (lvl >= 1 ? 1 : 0), 3, 5)) };
    case "judge": {
      const top = Math.max(...g.rounds.map(([x]) => x));
      return { ...g, rounds: Array.from({ length: n }, () => judgeRound(r, clamp(top + lvl, 3, 10))) };
    }
    case "gap":
      return { ...g, rounds: Array.from({ length: n }, () => gapRound(r, lvl)) };
    case "place": {
      const max = lvl >= 1 && g.max === 10 ? 20 : g.max;
      return { ...g, max, rounds: Array.from({ length: n }, () => int(r, 1, max - 1)) };
    }
    case "corners": {
      const pools = [["triangle", "square", "rectangle", "circle"], ["triangle", "square", "rectangle", "pentagon"], ["pentagon", "hexagon", "rectangle", "triangle"]];
      return { ...g, rounds: Array.from({ length: n }, () => pickOne(r, pools[clamp(lvl, 0, 2)])) };
    }
    case "where": {
      const all: Where[] = ["on", "under", "next to", "behind", "in front of"];
      const pool = lvl === 0 ? (["on", "under", "next to"] as Where[]) : all;
      return { ...g, rounds: Array.from({ length: n }, () => pickOne(r, pool)) };
    }
    case "sort": {
      const pool = lvl === 0 ? ["lotus", "diya"] : ["lotus", "diya", "pink", "blue", "yellow"];
      return { ...g, rounds: Array.from({ length: n }, () => pickOne(r, pool)) };
    }
    default:
      return g;
  }
}

function judgeRound(r: Rng, top: number): [number, number] {
  const n = int(r, Math.max(2, top - 3), top);
  const claim = r() < 0.45 ? n : clamp(n + pickOne(r, [-1, 1]), 1, 12);
  return [n, claim];
}
function gapRound(r: Rng, lvl: number): [number, number, number] {
  const step = lvl >= 2 && r() < 0.5 ? -1 : 1;
  const start = step > 0 ? int(r, [1, 5, 9][clamp(lvl, 0, 2)], [6, 11, 15][clamp(lvl, 0, 2)]) : int(r, 10, 19);
  return [start, step, int(r, 1, 4)];
}

function arcItem(day: number): Item {
  if (day >= 25) return "lotus";
  if (day >= 13) return day % 2 ? "vanara" : "arrow";
  return "modak";
}
// How hard the chapter's own numbers are, to size the boss's extra rounds.
function chapterTop(g: Game): number {
  const parts = g.type === "mixed" ? g.parts : [g];
  let top = 3;
  for (const p of parts) {
    if ("rounds" in p && Array.isArray(p.rounds)) {
      for (const x of p.rounds as unknown[]) {
        const v = Array.isArray(x) ? (x as unknown[]).filter((y) => typeof y === "number") as number[] : typeof x === "number" ? [x] : [];
        if (v.length) top = Math.max(top, Math.min(10, Math.max(...v)));
      }
    }
  }
  return top;
}

export interface Level { name: string; sub: string; boss?: boolean; game: Game }

/** Build Level 1 now; Level 2 and the Boss are built when reached, so Level 2 can adapt. */
export function levelPlan(quest: Quest, seed: number) {
  const r = rng(seed);
  const parts = quest.game.type === "mixed" ? quest.game.parts : [quest.game];
  const item = arcItem(quest.day);
  const top = chapterTop(quest.game);
  const mk = (lvl: number): Game => {
    const ps = parts.map((p) => vary(p, lvl, r));
    return ps.length === 1 ? ps[0] : { type: "mixed", parts: ps };
  };
  const boss = (): Game => {
    const hardest = parts.slice(-2).map((p) => {
      const v = vary(p, 2, r);
      return "rounds" in v && Array.isArray(v.rounds) ? ({ ...v, rounds: (v.rounds as unknown[]).slice(0, 2) } as Game) : v;
    });
    return { type: "mixed", parts: [
      { type: "judge", item, rounds: [judgeRound(r, top), judgeRound(r, top)] },
      ...hardest,
      { type: "gap", rounds: [gapRound(r, quest.day >= 13 ? 1 : 0), gapRound(r, quest.day >= 13 ? 2 : 1)] },
    ] };
  };
  return {
    level1: (): Level => ({ name: "Level 1", sub: "Warm up those powers!", game: mk(0) }),
    level2: (accuracy: number): Level => accuracy >= 0.7
      ? { name: "Level 2", sub: "Harder now!", game: mk(1) }
      : { name: "Level 2", sub: "Practice makes perfect!", game: mk(0) },
    boss: (): Level => ({ name: "BOSS", sub: quest.day >= 25 ? "Beat Mahishasura's trick!" : quest.day >= 13 ? "Beat Ravan's trick!" : "Beat Kaalu's trick!", boss: true, game: boss() }),
  };
}

export function isLevelled(quest: Quest) {
  return quest.game.type !== "check" && quest.game.type !== "test";
}

export function countRounds(g: Game): number {
  if (g.type === "mixed") return g.parts.reduce((a, p) => a + countRounds(p), 0);
  if (g.type === "check" || g.type === "test") return g.items.length;
  return "rounds" in g && Array.isArray(g.rounds) ? g.rounds.length : 1;
}
