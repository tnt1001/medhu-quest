"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemArt } from "@/components/Art";
import { DurgaArt, GaneshaArt, HanumanArt, KaaluArt, LionArt, RamArt } from "@/components/Cast";
import { Avatar } from "@/components/Avatars";
import { SceneView } from "@/components/Scene";
import LockModal from "@/components/LockModal";
import { PieceArt } from "@/components/chess/Pieces";
import MuteToggle from "@/components/MuteToggle";
import MusicToggle from "@/components/MusicToggle";
import { sfx } from "@/lib/audio";
import { ARCS, QUESTS, STARS_PER_CARD, type Quest } from "@/content/quests";

function Thumb({ q, h = 112 }: { q: Quest; h?: number }) {
  // Render the opening scene at full size, then shrink it into the tile.
  return (
    <div style={{ height: h, overflow: "hidden", position: "relative" }}>
      <div style={{ width: "200%", transform: "scale(.5)", transformOrigin: "top left", pointerEvents: "none" }}>
        <SceneView scene={q.story[0].s} height={`${h * 2}px`} />
      </div>
    </div>
  );
}

const Lock = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" aria-label="locked"><rect x="4" y="10" width="16" height="12" rx="3" fill="#f2c230" stroke="#c99a10" strokeWidth="1.5" /><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#c99a10" strokeWidth="2.5" fill="none" /><circle cx="12" cy="16" r="2" fill="#8a5a1a" /></svg>
);

export default function Home() {
  const [state, setState] = useState<{ stars: number; completed: number[]; attempted?: number[]; best?: Record<number, number> } | null>(null);
  const [locked, setLocked] = useState<Quest | null>(null);
  useEffect(() => {
    fetch("/api/state").then((r) => r.json()).then(setState).catch(() => setState({ stars: 0, completed: [] }));
  }, []);
  const done = new Set(state?.completed ?? []);
  const tried = new Set(state?.attempted ?? []);
  const best = state?.best ?? {};
  const next = QUESTS.find((q) => !done.has(q.day)) ?? null;
  const isOpen = (q: Quest) => q.day === 1 || done.has(q.day) || done.has(q.day - 1);
  const weak = (q: Quest) => tried.has(q.day) && !done.has(q.day);
  const lastDay = QUESTS[QUESTS.length - 1].day;
  const built = ARCS.filter((a) => a.days[0] <= lastDay);
  const arc = built.find((a) => next && next.day >= a.days[0] && next.day <= a.days[1]) ?? built[built.length - 1];
  const [showArc, setShowArc] = useState<number | null>(null);
  const viewArc = ARCS.find((a) => a.id === showArc) ?? arc;
  const arcQuests = QUESTS.filter((q) => q.day >= viewArc.days[0] && q.day <= viewArc.days[1]);
  const arcDone = arcQuests.filter((q) => done.has(q.day)).length;
  const stars = state?.stars ?? 0;
  const toCard = STARS_PER_CARD - (stars % STARS_PER_CARD);
  const arcAll = QUESTS.filter((q) => q.day >= arc.days[0] && q.day <= arc.days[1]);
  const pct = Math.round((arcAll.filter((q) => done.has(q.day)).length / arcAll.length) * 100);
  const lockedBy = locked ? next ?? QUESTS[0] : null;

  return (
    <main className="wrap">
      <div className="row spread">
        <div className="row" style={{ gap: 6 }}>
          <Avatar name="Medhu" size={48} />
          <div>
            <h1 className="title" style={{ fontSize: 20 }}>Medhu&apos;s Quest</h1>
            <div className="muted" style={{ fontSize: 12, fontWeight: 800 }}>Learn maths with Mooshak</div>
          </div>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <MusicToggle />
          <MuteToggle compact />
          <Link href="/cards" className="pill row" style={{ gap: 4, textDecoration: "none", fontSize: 16, padding: "4px 10px" }}>
            <ItemArt item="star" size={22} /><b>{stars}</b>
          </Link>
        </div>
      </div>

      <div className="track-switch">
        <span className="pill pill-on">🔢 Maths</span>
        <Link href="/chess" className="pill" style={{ textDecoration: "none" }}>♞ Chess</Link>
      </div>

      <div className={`arc-hero arc-${arc.id}`}>
        {arc.id === 1 ? (
          <>
            <div style={{ position: "absolute", right: -6, bottom: -6 }}><GaneshaArt size={112} /></div>
            <div className="kaalu-fly" style={{ position: "absolute", right: 100, top: 6 }}><KaaluArt size={52} /></div>
          </>
        ) : arc.id === 3 ? (
          <>
            <div style={{ position: "absolute", right: 70, bottom: -10 }} className="hop"><LionArt size={96} /></div>
            <div style={{ position: "absolute", right: -8, bottom: -10 }} className="breathe"><DurgaArt size={100} /></div>
          </>
        ) : (
          <>
            <div style={{ position: "absolute", right: 58, bottom: -8 }}><HanumanArt size={84} /></div>
            <div style={{ position: "absolute", right: -10, bottom: -10 }}><RamArt size={98} /></div>
          </>
        )}
        <div style={{ position: "relative", maxWidth: "62%" }}>
          <div className="eyebrow" style={{ color: "#fff3dd" }}>Arc {arc.id} · {arc.costars}</div>
          <div style={{ fontSize: 23, fontWeight: 900, color: "white", lineHeight: 1.1, margin: "4px 0 10px" }}>{arc.title}</div>
          <div style={{ height: 10, background: "rgba(255,255,255,.35)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: "white" }} />
          </div>
          <div style={{ fontSize: 12, marginTop: 6, fontWeight: 800, color: "#fff3dd" }}>{arcAll.filter((q) => done.has(q.day)).length} of {arcAll.length} games · {toCard} ★ to next hero card</div>
        </div>
      </div>

      {next && (
        <Link href={`/quest/${next.day}`} className="tile tile-next" style={{ textDecoration: "none" }}>
          <Thumb q={next} h={150} />
          <div className="tile-body" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div className="eyebrow">Game {next.day} · {weak(next) ? `Play again to unlock Game ${next.day + 1}` : "Play now"}</div>
              <div style={{ fontWeight: 900, fontSize: 19 }}>{next.title}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#c96a10" }}>⚡ {next.power.name}</div>
              <div className="row" style={{ gap: 0, marginTop: 6 }}>{next.costars.map((c, i) => <div key={c} style={{ marginLeft: i ? -8 : 0 }}><Avatar name={c} size={30} /></div>)}</div>
            </div>
            <span className="playbtn" aria-hidden="true">▶</span>
          </div>
        </Link>
      )}

      <Link href="/chess" className="chess-banner" style={{ textDecoration: "none" }}>
        <div className="row" style={{ gap: 0 }}>
          <PieceArt c="w" k="N" size={40} /><div style={{ marginLeft: -12 }}><PieceArt c="w" k="K" size={40} /></div><div style={{ marginLeft: -12 }}><PieceArt c="b" k="K" size={40} /></div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 900, fontSize: 16 }}>Chess Quest</div>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#7b5ea8" }}>Lord Ram vs Ravan on the chess board</div>
        </div>
        <span className="playbtn small" aria-hidden="true">▶</span>
      </Link>

      <div className="row spread" style={{ margin: "18px 0 8px" }}>
        <div className="eyebrow">Arc {viewArc.id} games · {arcDone}/{arcQuests.length}</div>
        {built.length > 1 && (
          <div className="row" style={{ gap: 4 }}>
            {built.map((a) => (
              <button key={a.id} className={`pill ${a.id === viewArc.id ? "pill-on" : ""}`} style={{ border: 0, cursor: "pointer", fontWeight: 800 }} onClick={() => setShowArc(a.id)}>Arc {a.id}</button>
            ))}
          </div>
        )}
      </div>
      <div className="tiles">
        {arcQuests.map((q) => {
          const open = isOpen(q);
          const finished = done.has(q.day);
          const current = next?.day === q.day;
          const body = (
            <>
              <div style={{ position: "relative" }}>
                <div className={open ? "" : "locked-art"}><Thumb q={q} /></div>
                {!open && <div className="lock-badge"><Lock /></div>}
                {finished && <div className="done-badge">✓</div>}
                <div className="num-badge">{q.day}</div>
              </div>
              <div className="tile-body">
                <div style={{ fontWeight: 900, fontSize: 14, lineHeight: 1.2, color: open ? "#2b2118" : "#9a8a78" }}>{q.title}</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: finished ? "#1f7a43" : current ? "#c96a10" : "#b5a591", marginTop: 2 }}>
                  {finished ? "Done ✓ Play again" : weak(q) ? `Play again! ${best[q.day] ?? 0}% → need 70%` : current ? "Play now!" : open ? "Open" : "Locked"}
                </div>
              </div>
            </>
          );
          return open ? (
            <Link key={q.day} href={`/quest/${q.day}`} className={`tile ${current ? "tile-current" : ""}`} style={{ textDecoration: "none" }}>{body}</Link>
          ) : (
            <button key={q.day} className="tile tile-locked" onClick={() => { sfx.locked(); setLocked(q); }}>{body}</button>
          );
        })}
      </div>

      <div className="eyebrow" style={{ margin: "22px 0 8px" }}>Coming next</div>
      {ARCS.filter((a) => a.days[0] > arc.days[1]).map((a) => (
        <button key={a.id} className="arc-locked" onClick={() => setLocked({ ...QUESTS[QUESTS.length - 1], day: a.days[0], title: `Arc ${a.id}: ${a.title}` } as Quest)}>
          <Lock />
          <div style={{ textAlign: "left" }}>
            <div style={{ fontWeight: 900 }}>Arc {a.id}: {a.title}</div>
            <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{a.costars} · finish Arc {a.id - 1} to unlock</div>
          </div>
        </button>
      ))}

      <div className="row" style={{ justifyContent: "space-between", marginTop: 24 }}>
        <Link href="/cards" className="btn ghost small" style={{ textDecoration: "none" }}>My powers</Link>
        <Link href="/admin" className="muted" style={{ fontSize: 13 }}>Papa&apos;s admin</Link>
      </div>

      {locked && lockedBy && (
        <LockModal
          title={locked.title.startsWith("Arc ") ? locked.title : `Game ${locked.day}`}
          need={lockedBy.title}
          needDay={lockedBy.day}
          retry={weak(lockedBy)}
          onClose={() => setLocked(null)}
        />
      )}
    </main>
  );
}
