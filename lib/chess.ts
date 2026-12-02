// A small chess engine for the chess track: any board size up to 8x8, legal moves,
// check, checkmate, and a gentle bot. No castling or en passant (not needed at age 4-5).

export type Color = "w" | "b";
export type Kind = "K" | "Q" | "R" | "B" | "N" | "P";
export interface Piece { c: Color; k: Kind }
/** Square name -> piece, e.g. { e1: { c: "w", k: "K" } }. */
export type Pos = Record<string, Piece>;
export interface Size { w: number; h: number }
export interface Move { from: string; to: string; capture?: Piece; promo?: boolean }

export const FILES = "abcdefgh";
export const sq = (f: number, r: number) => `${FILES[f]}${r + 1}`;
export const fr = (s: string): [number, number] => [FILES.indexOf(s[0]), Number(s.slice(1)) - 1];
export const onBoard = (f: number, r: number, size: Size) => f >= 0 && r >= 0 && f < size.w && r < size.h;
export const other = (c: Color): Color => (c === "w" ? "b" : "w");

/** "wR" -> { c: "w", k: "R" }. Content files use this short form. */
export function parsePos(short: Record<string, string>): Pos {
  const out: Pos = {};
  for (const [s, p] of Object.entries(short)) out[s] = { c: p[0] as Color, k: p[1] as Kind };
  return out;
}

const DIRS: Record<"R" | "B", [number, number][]> = {
  R: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  B: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
};
const KNIGHT: [number, number][] = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KING: [number, number][] = [...DIRS.R, ...DIRS.B];

/** Squares a piece could move to, ignoring whether its own king is left in check. `blocks` are rocks. */
export function pseudoMoves(pos: Pos, from: string, size: Size, blocks: string[] = []): Move[] {
  const p = pos[from];
  if (!p) return [];
  const [f, r] = fr(from);
  const out: Move[] = [];
  const rock = new Set(blocks);
  const push = (tf: number, tr: number, mode: "any" | "quiet" | "take" = "any") => {
    if (!onBoard(tf, tr, size)) return false;
    const to = sq(tf, tr);
    if (rock.has(to)) return false;
    const t = pos[to];
    if (t && t.c === p.c) return false;
    if (t && mode === "quiet") return false;
    if (!t && mode === "take") return true;
    const promo = p.k === "P" && (p.c === "w" ? tr === size.h - 1 : tr === 0);
    out.push({ from, to, capture: t, promo: promo || undefined });
    return !t;
  };
  const slide = (dirs: [number, number][]) => {
    for (const [df, dr] of dirs) {
      let tf = f + df, tr = r + dr;
      while (push(tf, tr)) { tf += df; tr += dr; }
    }
  };
  switch (p.k) {
    case "R": slide(DIRS.R); break;
    case "B": slide(DIRS.B); break;
    case "Q": slide([...DIRS.R, ...DIRS.B]); break;
    case "N": KNIGHT.forEach(([df, dr]) => push(f + df, r + dr)); break;
    case "K": KING.forEach(([df, dr]) => push(f + df, r + dr)); break;
    case "P": {
      const d = p.c === "w" ? 1 : -1;
      const start = p.c === "w" ? 1 : size.h - 2;
      if (onBoard(f, r + d, size) && !pos[sq(f, r + d)] && !rock.has(sq(f, r + d))) {
        push(f, r + d, "quiet");
        if (r === start && size.h >= 6 && onBoard(f, r + 2 * d, size) && !pos[sq(f, r + 2 * d)] && !rock.has(sq(f, r + 2 * d))) push(f, r + 2 * d, "quiet");
      }
      push(f - 1, r + d, "take");
      push(f + 1, r + d, "take");
      break;
    }
  }
  return out;
}

/** Squares attacked by a piece (for pawns: the two diagonals, even if empty). */
export function attacks(pos: Pos, from: string, size: Size): string[] {
  const p = pos[from];
  if (!p) return [];
  if (p.k === "P") {
    const [f, r] = fr(from);
    const d = p.c === "w" ? 1 : -1;
    return [[f - 1, r + d], [f + 1, r + d]].filter(([a, b]) => onBoard(a, b, size)).map(([a, b]) => sq(a, b));
  }
  // Include squares holding friendly pieces: a defended piece can't be taken by a king.
  const [f, r] = fr(from);
  const out: string[] = [];
  const steps = (dirs: [number, number][], slide: boolean) => {
    for (const [df, dr] of dirs) {
      let tf = f + df, tr = r + dr;
      while (onBoard(tf, tr, size)) {
        out.push(sq(tf, tr));
        if (!slide || pos[sq(tf, tr)]) break;
        tf += df; tr += dr;
      }
    }
  };
  if (p.k === "R") steps(DIRS.R, true);
  if (p.k === "B") steps(DIRS.B, true);
  if (p.k === "Q") steps([...DIRS.R, ...DIRS.B], true);
  if (p.k === "N") steps(KNIGHT, false);
  if (p.k === "K") steps(KING, false);
  return out;
}

export function attackedBy(pos: Pos, color: Color, size: Size): Set<string> {
  const s = new Set<string>();
  for (const from of Object.keys(pos)) if (pos[from].c === color) attacks(pos, from, size).forEach((t) => s.add(t));
  return s;
}

/** Which enemy pieces attack this square (used to show "Ravan's arrow can reach here!"). */
export function attackersOf(pos: Pos, target: string, color: Color, size: Size): string[] {
  return Object.keys(pos).filter((from) => pos[from].c === color && attacks(pos, from, size).includes(target));
}

export function apply(pos: Pos, m: Move): Pos {
  const next: Pos = { ...pos };
  const p = next[m.from];
  delete next[m.from];
  next[m.to] = m.promo ? { c: p.c, k: "Q" } : p;
  return next;
}

export const kingOf = (pos: Pos, c: Color) => Object.keys(pos).find((s) => pos[s].c === c && pos[s].k === "K");

export function inCheck(pos: Pos, c: Color, size: Size) {
  const k = kingOf(pos, c);
  return !!k && attackedBy(pos, other(c), size).has(k);
}

/** Legal moves for one piece: if its side has a king, moves that leave the king in check are removed. */
export function legalFrom(pos: Pos, from: string, size: Size, blocks: string[] = []): Move[] {
  const p = pos[from];
  if (!p) return [];
  const pm = pseudoMoves(pos, from, size, blocks);
  if (!kingOf(pos, p.c)) return pm;
  return pm.filter((m) => !inCheck(apply(pos, m), p.c, size));
}

export function legalMoves(pos: Pos, c: Color, size: Size, blocks: string[] = []): Move[] {
  return Object.keys(pos).filter((s) => pos[s].c === c).flatMap((s) => legalFrom(pos, s, size, blocks));
}

export const isMate = (pos: Pos, c: Color, size: Size) => inCheck(pos, c, size) && legalMoves(pos, c, size).length === 0;
export const isStalemate = (pos: Pos, c: Color, size: Size) => !inCheck(pos, c, size) && legalMoves(pos, c, size).length === 0;

export const VALUE: Record<Kind, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 100 };

// ---------- The bot ----------

export type Goal = "mate" | "pawns";

/** Pawn race: a side wins by reaching the far rank, or when the other side has no pawns or no moves. */
export function pawnRaceWinner(pos: Pos, toMove: Color, size: Size): Color | null {
  for (const s of Object.keys(pos)) {
    const p = pos[s];
    if (p.k !== "P" && p.k !== "Q") continue;
    const r = fr(s)[1];
    if (p.c === "w" && (r === size.h - 1 || p.k === "Q")) return "w";
    if (p.c === "b" && (r === 0 || p.k === "Q")) return "b";
  }
  const w = Object.values(pos).some((p) => p.c === "w");
  const b = Object.values(pos).some((p) => p.c === "b");
  if (!w) return "b";
  if (!b) return "w";
  if (legalMoves(pos, toMove, size).length === 0) return other(toMove);
  return null;
}

function evaluate(pos: Pos, size: Size, goal: Goal): number {
  // Positive is good for black (the bot).
  let s = 0;
  for (const [square, p] of Object.entries(pos)) {
    const v = VALUE[p.k] + (p.k === "P" ? (goal === "pawns" ? 0.6 : 0.1) * (p.c === "w" ? fr(square)[1] : size.h - 1 - fr(square)[1]) : 0);
    s += p.c === "b" ? v : -v;
  }
  return s;
}

function terminal(pos: Pos, toMove: Color, size: Size, goal: Goal): number | null {
  if (goal === "pawns") {
    const w = pawnRaceWinner(pos, toMove, size);
    return w === null ? null : w === "b" ? 1000 : -1000;
  }
  if (legalMoves(pos, toMove, size).length === 0) {
    if (!inCheck(pos, toMove, size)) return 0;
    return toMove === "b" ? -1000 : 1000;
  }
  return null;
}

function search(pos: Pos, toMove: Color, depth: number, size: Size, goal: Goal): number {
  const t = terminal(pos, toMove, size, goal);
  if (t !== null) return t * (1 + depth * 0.01);
  if (depth === 0) return evaluate(pos, size, goal);
  const moves = legalMoves(pos, toMove, size);
  let best = toMove === "b" ? -Infinity : Infinity;
  for (const m of moves) {
    const v = search(apply(pos, m), other(toMove), depth - 1, size, goal);
    best = toMove === "b" ? Math.max(best, v) : Math.min(best, v);
  }
  return best;
}

/**
 * Pick a move for black. level 1 = very gentle (often misses things), 2 = looks one reply ahead,
 * 3 = sharper. Randomness keeps every battle different.
 */
export function botMove(pos: Pos, size: Size, goal: Goal, level = 1, random: () => number = Math.random): Move | null {
  const moves = legalMoves(pos, "b", size);
  if (!moves.length) return null;
  const depth = level >= 3 ? 3 : level === 2 ? 2 : 1;
  const noise = level >= 3 ? 0.3 : level === 2 ? 1.2 : 3;
  // Even at level 1, always take a win that is right there.
  const scored = moves.map((m) => {
    const next = apply(pos, m);
    const t = terminal(next, "w", size, goal);
    const v = t !== null ? t : search(next, "w", depth - 1, size, goal);
    return { m, v: v + random() * noise };
  });
  scored.sort((a, b) => b.v - a.v);
  return scored[0].m;
}
