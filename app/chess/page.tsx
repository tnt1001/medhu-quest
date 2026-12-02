"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemArt } from "@/components/Art";
import { HanumanArt, RamArt } from "@/components/Cast";
import { SceneView } from "@/components/Scene";
import MuteToggle from "@/components/MuteToggle";
import MusicToggle from "@/components/MusicToggle";
import { PieceArt } from "@/components/chess/Pieces";
import { sfx } from "@/lib/audio";
import { CHESS, CHESS_ARCS, type ChessChapter } from "@/content/chess";

const Lock = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" aria-label="locked"><rect x="4" y="10" width="16" height="12" rx="3" fill="#f2c230" stroke="#c99a10" strokeWidth="1.5" /><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#c99a10" strokeWidth="2.5" fill="none" /><circle cx="12" cy="16" r="2" fill="#8a5a1a" /></svg>
);

function Thumb({ c, h = 112 }: { c: ChessChapter; h?: number }) {
  return (
    <div style={{ height: h, overflow: "hidden", position: "relative" }}>
      <div style={{ width: "200%", transform: "scale(.5)", transformOrigin: "top left", pointerEvents: "none" }}>
        <SceneView scene={c.story[0].s} height={`${h * 2}px`} />
      </div>
      {c.piece && <div style={{ position: "absolute", left: 6, bottom: 6 }}><PieceArt c="w" k={c.piece} size={34} /></div>}
    </div>
  );
}

export default function ChessMap() {
  const [state, setState] = useState<{ stars: number; completed: number[]; attempted?: number[]; best?: Record<number, number> } | null>(null);
  const [locked, setLocked] = useState<ChessChapter | null>(null);
  useEffect(() => {
    fetch("/api/state").then((r) => r.json()).then(setState).catch(() => setState({ stars: 0, completed: [] }));
  }, []);
  const done = new Set(state?.completed ?? []);
  const tried = new Set(state?.attempted ?? []);
  const best = state?.best ?? {};
  const next = CHESS.find((c) => !done.has(c.id)) ?? null;
  const isOpen = (c: ChessChapter) => c.id === CHESS[0].id || done.has(c.id) || done.has(c.id - 1);
  const weak = (c: ChessChapter) => tried.has(c.id) && !done.has(c.id);
  const num = (c: ChessChapter) => c.id - CHESS[0].id + 1;
  const pct = Math.round((CHESS.filter((c) => done.has(c.id)).length / CHESS.length) * 100);

  return (
    <main className="wrap">
      <div className="row spread">
        <div className="row" style={{ gap: 6 }}>
          <PieceArt c="w" k="N" size={46} />
          <div>
            <h1 className="title" style={{ fontSize: 20 }}>Chess Quest</h1>
            <div className="muted" style={{ fontSize: 12, fontWeight: 800 }}>Lord Ram vs Ravan on the chess board</div>
          </div>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <MusicToggle />
          <MuteToggle compact />
          <Link href="/cards" className="pill row" style={{ gap: 4, textDecoration: "none", fontSize: 16, padding: "4px 10px" }}>
            <ItemArt item="star" size={22} /><b>{state?.stars ?? 0}</b>
          </Link>
        </div>
      </div>

      <div className="track-switch">
        <Link href="/" className="pill" style={{ textDecoration: "none" }}>🔢 Maths</Link>
        <span className="pill pill-on">♞ Chess</span>
      </div>

      <div className="arc-hero arc-chess">
        <div style={{ position: "absolute", right: 64, bottom: -8 }} className="hop"><HanumanArt size={78} /></div>
        <div style={{ position: "absolute", right: -10, bottom: -10 }}><RamArt size={92} /></div>
        <div style={{ position: "relative", maxWidth: "58%" }}>
          <div className="eyebrow" style={{ color: "#fff3dd" }}>Chess · Lord Ram vs Ravan</div>
          <div style={{ fontSize: 23, fontWeight: 900, color: "white", lineHeight: 1.1, margin: "4px 0 10px" }}>The battle for Lanka</div>
          <div style={{ height: 10, background: "rgba(255,255,255,.35)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: "white" }} />
          </div>
          <div style={{ fontSize: 12, marginTop: 6, fontWeight: 800, color: "#fff3dd" }}>{CHESS.filter((c) => done.has(c.id)).length} of {CHESS.length} chess games</div>
        </div>
      </div>

      {next && (
        <Link href={`/chess/${next.id}`} className="tile tile-next" style={{ textDecoration: "none" }}>
          <Thumb c={next} h={150} />
          <div className="tile-body" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div className="eyebrow">Chess {num(next)} · {weak(next) ? `Play again to unlock Chess ${num(next) + 1}` : "Play now"}</div>
              <div style={{ fontWeight: 900, fontSize: 19 }}>{next.title}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#c96a10" }}>♞ {next.power.name}</div>
            </div>
            <span className="playbtn" aria-hidden="true">▶</span>
          </div>
        </Link>
      )}

      {CHESS_ARCS.map((arc) => {
        const list = CHESS.filter((c) => c.id >= arc.ids[0] && c.id <= arc.ids[1]);
        return (
          <div key={arc.id}>
            <div className="eyebrow" style={{ margin: "18px 0 8px" }}>{arc.title} · {list.filter((c) => done.has(c.id)).length}/{list.length}</div>
            <div className="tiles">
              {list.map((c) => {
                const open = isOpen(c);
                const finished = done.has(c.id);
                const current = next?.id === c.id;
                const body = (
                  <>
                    <div style={{ position: "relative" }}>
                      <div className={open ? "" : "locked-art"}><Thumb c={c} /></div>
                      {!open && <div className="lock-badge"><Lock /></div>}
                      {finished && <div className="done-badge">✓</div>}
                      <div className="num-badge">{num(c)}</div>
                    </div>
                    <div className="tile-body">
                      <div style={{ fontWeight: 900, fontSize: 14, lineHeight: 1.2, color: open ? "#2b2118" : "#9a8a78" }}>{c.title}</div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: finished ? "#1f7a43" : current ? "#c96a10" : "#b5a591", marginTop: 2 }}>
                        {finished ? "Done ✓ Play again" : weak(c) ? `Play again! ${best[c.id] ?? 0}% → need 70%` : current ? "Play now!" : open ? "Open" : "Locked"}
                      </div>
                    </div>
                  </>
                );
                return open ? (
                  <Link key={c.id} href={`/chess/${c.id}`} className={`tile ${current ? "tile-current" : ""}`} style={{ textDecoration: "none" }}>{body}</Link>
                ) : (
                  <button key={c.id} className="tile tile-locked" onClick={() => { sfx.locked(); setLocked(c); }}>{body}</button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="row" style={{ justifyContent: "space-between", marginTop: 24 }}>
        <Link href="/" className="btn ghost small" style={{ textDecoration: "none" }}>Maths quest</Link>
        <Link href="/admin" className="muted" style={{ fontSize: 13 }}>Papa&apos;s admin</Link>
      </div>

      {locked && next && (
        <div className="modal-bg" onClick={() => setLocked(null)}>
          <div className="modal pop" onClick={(e) => e.stopPropagation()}>
            <div className="lock-big" aria-hidden="true"><Lock /></div>
            <p className="title" style={{ marginTop: 6 }}>Chess {num(locked)} is locked!</p>
            <p style={{ fontSize: 17, fontWeight: 700, margin: "6px 0 14px" }}>{weak(next) ? <>Play <b>{next.title}</b> again and get 7 out of 10 right to open the next one!</> : <>Chess games open one by one. Your next one is <b>{next.title}</b>.</>}</p>
            <div className="row" style={{ justifyContent: "center", gap: 10 }}>
              <button className="btn ghost small" onClick={() => setLocked(null)}>OK</button>
              <Link href={`/chess/${next.id}`} className="btn small" style={{ textDecoration: "none" }}>Play it</Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
