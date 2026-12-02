// Helpers for the chess mini-games: fewest moves to collect every laddoo, and puzzle checks.
import type { ChessPuzzle } from "@/content/chess";
import { VALUE, apply, inCheck, isMate, legalFrom, legalMoves, parsePos, type Pos, type Size } from "@/lib/chess";

export const sizeOf = (p: { size: [number, number] }): Size => ({ w: p.size[0], h: p.size[1] });

/** Fewest white moves to collect every laddoo (rakshasas stand still and can be captured). */
export function collectPar(p: ChessPuzzle): number | null {
  const size = sizeOf(p);
  const rocks = p.rocks ?? [];
  const start = parsePos(p.pieces);
  const key = (pos: Pos, left: string[]) => `${Object.keys(pos).sort().map((s) => s + pos[s].c + pos[s].k).join(",")}|${left.join(",")}`;
  let frontier: { pos: Pos; left: string[] }[] = [{ pos: start, left: [...(p.items ?? [])].sort() }];
  const seen = new Set([key(start, frontier[0].left)]);
  for (let depth = 0; depth <= 8; depth++) {
    const next: typeof frontier = [];
    for (const st of frontier) {
      if (st.left.length === 0) return depth;
      for (const from of Object.keys(st.pos)) {
        if (st.pos[from].c !== "w") continue;
        for (const m of legalFrom(st.pos, from, size, rocks)) {
          const pos = apply(st.pos, m);
          const left = st.left.filter((s) => s !== m.to);
          const k = key(pos, left);
          if (seen.has(k)) continue;
          seen.add(k);
          next.push({ pos, left });
        }
      }
    }
    frontier = next;
  }
  return null;
}

/** For a "capture" puzzle: the squares that count as the right capture. */
export function goodCaptures(p: ChessPuzzle): string[] {
  const size = sizeOf(p);
  const pos = parsePos(p.pieces);
  const caps = legalMoves(pos, "w", size).filter((m) => m.capture);
  if (p.target) return caps.some((m) => m.to === p.target) ? [p.target] : [];
  return [...new Set(caps.map((m) => m.to))];
}

export const biggestCapture = (p: ChessPuzzle) => {
  const pos = parsePos(p.pieces);
  const caps = legalMoves(pos, "w", sizeOf(p)).filter((m) => m.capture);
  return Math.max(0, ...caps.map((m) => VALUE[m.capture!.k]));
};

/** Every problem found with a puzzle (empty = good). Used by scripts/check-chess.ts. */
export function problems(p: ChessPuzzle): string[] {
  const size = sizeOf(p);
  const pos = parsePos(p.pieces);
  const out: string[] = [];
  for (const s of [...Object.keys(p.pieces), ...(p.items ?? []), ...(p.rocks ?? [])]) {
    const f = "abcdefgh".indexOf(s[0]), r = Number(s.slice(1)) - 1;
    if (f < 0 || f >= size.w || r < 0 || r >= size.h) out.push(`${s} is off the board`);
  }
  switch (p.kind) {
    case "moves":
      if (!p.from || !pos[p.from]) out.push("moves: no piece on from");
      else if (legalFrom(pos, p.from, size, p.rocks).length === 0) out.push("moves: piece has no moves");
      break;
    case "collect":
      if (!p.items?.length) out.push("collect: no laddoos");
      else if (collectPar(p) === null) out.push("collect: can't be solved in 8 moves");
      break;
    case "capture": {
      const g = goodCaptures(p);
      if (!g.length) out.push("capture: no capture available");
      if (p.target && VALUE[pos[p.target]?.k ?? "P"] < biggestCapture(p)) out.push("capture: target isn't the biggest");
      break;
    }
    case "mate":
      if (inCheck(pos, "b", size)) out.push("mate: Ravan already in check");
      if (!legalMoves(pos, "w", size).some((m) => isMate(apply(pos, m), "b", size))) out.push("mate: no mate in one");
      break;
    case "escape":
      if (!inCheck(pos, "w", size)) out.push("escape: Lord Ram is not in check");
      if (!legalMoves(pos, "w", size).length) out.push("escape: no way out");
      break;
  }
  return out;
}
