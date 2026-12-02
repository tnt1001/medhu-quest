"use client";
import { useEffect, useMemo, useState } from "react";
import Board from "@/components/chess/Board";
import type { ChessDemo as Demo } from "@/content/chess";
import { apply, legalFrom, parsePos, type Move } from "@/lib/chess";
import { sfx } from "@/lib/audio";

/** How long a demo needs to play before the lesson moves on. */
export const chessDemoMs = (d: Demo) => 1800 + (d.move ? 1400 : 0);

/** A learn-step animation: the board appears, the piece's roads glow, then it moves. */
export default function ChessDemoView({ demo, k }: { demo: Demo; k: number }) {
  const size = { w: demo.size[0], h: demo.size[1] };
  const start = useMemo(() => parsePos(demo.pieces), [demo]);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => { if (demo.move) { setPhase(2); sfx.whoosh(); } }, 1900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [demo, k]);
  const roads = demo.show ? legalFrom(start, demo.show, size, demo.rocks).map((m) => m.to) : [];
  const glow = phase >= 1 ? [...(demo.marks ?? []), ...roads] : [];
  const move: Move | null = demo.move ? { from: demo.move[0], to: demo.move[1], capture: start[demo.move[1]], promo: start[demo.move[0]]?.k === "P" && Number(demo.move[1].slice(1)) === size.h ? true : undefined } : null;
  const pos = phase >= 2 && move ? apply(start, move) : start;
  const items = (demo.items ?? []).filter((s) => !(phase >= 2 && move?.to === s));
  return (
    <Board size={size} pos={pos} rocks={demo.rocks} items={items} glow={phase === 1 ? glow : phase >= 2 ? [] : []} selected={phase === 1 ? demo.show ?? null : null} lastMove={phase >= 2 ? move : null} maxW={360} />
  );
}
