"use client";
import { useEffect, useRef, useState } from "react";
import { FILES, fr, type Move, type Pos, type Size } from "@/lib/chess";
import { LaddooArt, PieceArt, RockArt } from "@/components/chess/Pieces";

export interface BoardProps {
  size: Size;
  pos: Pos;
  rocks?: string[];
  items?: string[];
  selected?: string | null;
  /** Small dots: where the selected piece may go. */
  dots?: string[];
  /** Soft gold glow (learn demos, hints). */
  glow?: string[];
  /** Squares found correctly (green). */
  found?: string[];
  /** Square that was a wrong tap (red shake). */
  wrong?: string | null;
  /** Enemy pieces to flash (they attack the square you tried). */
  danger?: string[];
  /** King in check (red ring). */
  check?: string | null;
  lastMove?: Move | null;
  onTap?: (square: string) => void;
  /** Max board width in px. */
  maxW?: number;
}

// Keeps a stable id per piece so moves slide across the board instead of popping.
function useIds(pos: Pos, lastMove: Move | null | undefined) {
  const ref = useRef<{ ids: Map<string, number>; next: number; pos: Pos | null }>({ ids: new Map(), next: 1, pos: null });
  const st = ref.current;
  if (st.pos !== pos) {
    const ids = new Map<string, number>();
    if (lastMove && st.ids.has(lastMove.from) && pos[lastMove.to] && !pos[lastMove.from]) ids.set(lastMove.to, st.ids.get(lastMove.from)!);
    for (const s of Object.keys(pos)) {
      if (ids.has(s)) continue;
      const old = st.ids.get(s);
      const used = [...ids.values()];
      if (old && !used.includes(old) && st.pos?.[s] && st.pos[s].c === pos[s].c) ids.set(s, old);
      else ids.set(s, st.next++);
    }
    st.ids = ids;
    st.pos = pos;
  }
  return st.ids;
}

export default function Board({ size, pos, rocks = [], items = [], selected, dots = [], glow = [], found = [], wrong, danger = [], check, lastMove, onTap, maxW = 460 }: BoardProps) {
  const ids = useIds(pos, lastMove);
  const box = useRef<HTMLDivElement>(null);
  const [boardW, setBoardW] = useState(340);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setBoardW(el.clientWidth || 340);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cw = 100 / size.w;
  const ch = 100 / size.h;
  const squares: { s: string; f: number; r: number }[] = [];
  for (let r = size.h - 1; r >= 0; r--) for (let f = 0; f < size.w; f++) squares.push({ s: `${FILES[f]}${r + 1}`, f, r });
  const at = (s: string) => {
    const [f, r] = fr(s);
    return { left: `${f * cw}%`, top: `${(size.h - 1 - r) * ch}%`, width: `${cw}%`, height: `${ch}%` };
  };
  const pieceSize = Math.round((boardW / size.w) * 0.82);
  return (
    <div className="cboard-frame" style={{ maxWidth: maxW }}>
      <div className="cboard" ref={box} style={{ aspectRatio: `${size.w} / ${size.h}` }}>
        {squares.map(({ s, f, r }) => {
          const dark = (f + r) % 2 === 0;
          const cls = [
            "csq", dark ? "dark" : "light",
            selected === s ? "sel" : "", glow.includes(s) ? "glow" : "", found.includes(s) ? "found" : "",
            wrong === s ? "wrong" : "", lastMove && (lastMove.from === s || lastMove.to === s) ? "last" : "",
            danger.includes(s) ? "danger" : "", check === s ? "incheck" : "",
          ].join(" ");
          return (
            <button key={s} className={cls} style={at(s)} onClick={() => onTap?.(s)} aria-label={s}>
              {rocks.includes(s) && <span className="cicon"><RockArt size={pieceSize * 0.9} /></span>}
              {items.includes(s) && !pos[s] && <span className="cicon bobble"><LaddooArt size={pieceSize * 0.8} /></span>}
              {dots.includes(s) && <span className={`cdot ${pos[s] ? "ring" : ""}`} />}
            </button>
          );
        })}
        {Object.keys(pos).map((s) => (
          <div key={ids.get(s)} className={`cpiece ${selected === s ? "lift" : ""}`} style={at(s)}>
            <PieceArt c={pos[s].c} k={pos[s].k} size={pieceSize} />
          </div>
        ))}
      </div>
    </div>
  );
}
