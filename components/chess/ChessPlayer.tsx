"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemArt } from "@/components/Art";
import { CardPortrait, MooshakArt, RamArt } from "@/components/Cast";
import { Avatar } from "@/components/Avatars";
import { SceneView } from "@/components/Scene";
import MuteToggle from "@/components/MuteToggle";
import MusicToggle from "@/components/MusicToggle";
import ChessDemoView, { chessDemoMs } from "@/components/chess/ChessDemo";
import PuzzleView from "@/components/chess/PuzzleView";
import { LaddooArt, PieceArt } from "@/components/chess/Pieces";
import { CARDS, STARS_PER_CARD, displayName } from "@/content/quests";
import { CHESS, CHESS_ARCS, CP, PIECE_NAME, type ChessChapter } from "@/content/chess";
import { PASS } from "@/lib/pass";
import { narrate, preload, say, sfx, sleep, stop } from "@/lib/audio";
import { clean } from "@/lib/phrases";

type Step = "intro" | "story" | "learn" | "guided" | "play" | "reward";

const STAGES: { key: string; label: string; steps: Step[] }[] = [
  { key: "story", label: "Story", steps: ["intro", "story"] },
  { key: "learn", label: "Learn", steps: ["learn"] },
  { key: "try", label: "Try", steps: ["guided"] },
  { key: "play", label: "Play", steps: ["play"] },
  { key: "win", label: "Win", steps: ["reward"] },
];

function StageBar({ step }: { step: Step }) {
  const at = STAGES.findIndex((s) => s.steps.includes(step));
  return (
    <div className="stagebar">
      {STAGES.map((s, i) => (
        <div key={s.key} className={`stg ${i < at ? "done" : i === at ? "on" : ""}`}>
          <span className="dot">{i < at ? "✓" : i + 1}</span>
          {i === at && <span>{s.label}</span>}
        </div>
      ))}
    </div>
  );
}

const GAP = 600;

export default function ChessPlayer({ chapter }: { chapter: ChessChapter }) {
  const [step, setStep] = useState<Step>("intro");
  const [panel, setPanel] = useState(0);
  const [lstep, setLstep] = useState(0);
  const [replay, setReplay] = useState(0);
  const [auto, setAuto] = useState(true);
  const [phase, setPhase] = useState<"enter" | "speaking" | "gap" | "idle">("enter");
  const [tick, setTick] = useState(0);
  const [pi, setPi] = useState(0);
  const [score, setScore] = useState({ tries: 0, correct: 0, triedAgain: false });
  const [reward, setReward] = useState<{ stars: number; total: number; error?: string } | null>(null);
  const [lockedBy, setLockedBy] = useState<number | null>(null);
  const [retryNeed, setRetryNeed] = useState(false);

  const guided = chapter.puzzles[0];
  const play = chapter.puzzles.slice(1);

  // Chapters unlock in order. Papa can open any chapter with ?papa=1.
  useEffect(() => {
    if (chapter.id === CHESS[0].id || new URLSearchParams(window.location.search).get("papa") === "1") return;
    fetch("/api/state").then((r) => r.json()).then((d: { completed: number[]; attempted?: number[] }) => {
      const done = new Set(d.completed ?? []);
      if (!done.has(chapter.id) && !done.has(chapter.id - 1)) {
        const need = CHESS.find((c) => !done.has(c.id))?.id ?? CHESS[0].id;
        setLockedBy(need);
        setRetryNeed((d.attempted ?? []).includes(need));
      }
    }).catch(() => {});
  }, [chapter.id]);

  // Story and Learn play themselves, like the maths chapters.
  useEffect(() => {
    if (step !== "story" && step !== "learn") return;
    let cancelled = false;
    const text = step === "story" ? chapter.story[panel].t : chapter.learn[lstep].t;
    const nextText = step === "story" ? chapter.story[panel + 1]?.t ?? chapter.learn[0]?.t : chapter.learn[lstep + 1]?.t;
    if (nextText) preload(nextText);
    const minMs = step === "learn" ? chessDemoMs(chapter.learn[lstep].demo) : 0;
    (async () => {
      setPhase("enter");
      await sleep(200);
      if (cancelled) return;
      setPhase("speaking");
      const started = Date.now();
      await narrate(text);
      if (cancelled) return;
      const left = minMs - (Date.now() - started);
      if (left > 0) await sleep(left);
      if (cancelled) return;
      if (!auto) { setPhase("idle"); return; }
      const last = step === "story" ? false : lstep + 1 >= chapter.learn.length;
      if (last) { setPhase("idle"); return; }
      setPhase("gap");
      await sleep(GAP);
      if (cancelled || !auto) return;
      if (step === "story") {
        if (panel + 1 < chapter.story.length) setPanel(panel + 1);
        else { setLstep(0); setStep("learn"); }
      } else setLstep(lstep + 1);
    })();
    return () => { cancelled = true; };
  }, [step, panel, lstep, auto, tick, chapter]);

  useEffect(() => {
    [...chapter.story.map((p) => p.t), ...chapter.learn.map((l) => l.t)].forEach((t, k) => setTimeout(() => preload(t), k * 150));
    return () => stop();
  }, [chapter]);
  useEffect(() => { if (typeof window !== "undefined") window.scrollTo({ top: 0 }); }, [step, panel, lstep, pi]);
  useEffect(() => { if (step === "story" && panel > 0) sfx.swish(); }, [step, panel]);
  useEffect(() => { if (step === "reward") { sfx.win(); setTimeout(() => say(CP.newPower(chapter.power.name)), 700); } }, [step, chapter.power.name]);

  const skip = () => {
    stop();
    if (step === "story") {
      if (panel + 1 < chapter.story.length) setPanel(panel + 1);
      else { setLstep(0); setStep("learn"); }
    } else if (step === "learn" && lstep + 1 < chapter.learn.length) setLstep(lstep + 1);
  };

  const finish = async (final: { tries: number; correct: number; triedAgain: boolean }) => {
    setStep("reward");
    try {
      const res = await fetch("/api/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day: chapter.id, mooshakFixed: false, triedAgain: final.triedAgain, summary: { ...final, scored: true, skill: "CHESS", game: `Chess: ${chapter.title}` } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "save failed");
      setReward(data);
    } catch (e) {
      setReward({ stars: 3 + (final.triedAgain ? 1 : 0), total: -1, error: String(e) });
    }
  };

  if (lockedBy) {
    const need = CHESS.find((c) => c.id === lockedBy);
    return (
      <main className="wrap center" style={{ paddingTop: 60 }}>
        <MooshakArt size={110} mood="thinking" />
        <p className="big">This chess game is locked!</p>
        <p style={{ fontSize: 18, fontWeight: 700 }}>{retryNeed ? <>Play <b>{need?.title}</b> again and get 7 out of 10 right to open this one!</> : <>Chess games open one by one. Your next one is <b>{need?.title}</b>.</>}</p>
        <div className="row" style={{ justifyContent: "center", gap: 10, marginTop: 16 }}>
          <Link href="/chess" className="btn ghost" style={{ textDecoration: "none" }}>Chess map</Link>
          <Link href={`/chess/${lockedBy}`} className="btn" style={{ textDecoration: "none" }}>Go</Link>
        </div>
      </main>
    );
  }

  const n = chapter.id - CHESS[0].id + 1;
  const AutoStatus = ({ k }: { k: string }) => (
    <div className="autostatus">
      {phase === "speaking" && <span className="wave" aria-label="reading"><i /><i /><i /><i /></span>}
      {phase === "gap" && auto && <div className="autobar"><div key={k} style={{ animation: `grow ${GAP}ms linear forwards` }} /></div>}
    </div>
  );

  return (
    <main className="wrap chess-wrap">
      <div className="row spread" style={{ marginBottom: 8 }}>
        <Link href="/chess" className="pill" style={{ textDecoration: "none" }}>← Chess map</Link>
        <div className="row" style={{ gap: 6 }}><MusicToggle /><MuteToggle compact /><span className="pill">Chess {n}</span></div>
      </div>
      {step !== "intro" && <StageBar step={step} />}

      {step === "intro" && (
        <div className="fade-in">
          <SceneView scene={chapter.story[0].s} height="clamp(220px, 40dvh, 340px)" />
          <div className="center" style={{ marginTop: 14 }}>
            <div className="eyebrow">Chess {n}</div>
            <h1 className="big" style={{ margin: "4px 0 10px" }}>{chapter.title}</h1>
            <div className="row" style={{ justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
              {chapter.piece && (
                <div className="center" style={{ width: 96 }}><div className="row" style={{ justifyContent: "center" }}><PieceArt c="w" k={chapter.piece} size={56} /></div><b style={{ fontSize: 12, display: "block", marginTop: 4 }}>{PIECE_NAME[chapter.piece].replace(/^the /, "")}</b></div>
              )}
              {chapter.costars.filter((c) => c !== "Ravan").map((c) => (
                <div key={c} className="center" style={{ width: 84 }}><div className="row" style={{ justifyContent: "center" }}><Avatar name={c} size={52} /></div><b style={{ fontSize: 12, display: "block", marginTop: 4 }}>{displayName(c)}</b></div>
              ))}
            </div>
            <div className="power-chip" style={{ marginTop: 14 }}>
              <span className="power-ico">♞</span>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#8a5a1a", textTransform: "uppercase", letterSpacing: ".05em" }}>You will win</div>
                <div style={{ fontWeight: 900 }}>{chapter.power.name}</div>
              </div>
            </div>
            <div style={{ marginTop: 18 }}><button className="btn" onClick={() => setStep("story")}>Play!</button></div>
            <p className="muted" style={{ fontSize: 12, marginTop: 18 }}>For Papa: {chapter.power.desc}</p>
          </div>
        </div>
      )}

      {step === "story" && (
        <div className="fade-in" key={`s${panel}`}>
          <div className="row" style={{ justifyContent: "flex-end", marginBottom: 6 }}>
            <button className="skipbtn" onClick={() => { stop(); setLstep(0); setStep("learn"); }}>Skip story ⏭</button>
          </div>
          <div onClick={skip} style={{ cursor: "pointer" }}><SceneView scene={chapter.story[panel].s} /></div>
          <div className="storycard">
            <p className="panel-text" style={{ margin: 0 }}>{clean(chapter.story[panel].t)}</p>
            <div className="row spread" style={{ marginTop: 10 }}>
              <button className="speak" onClick={() => { setAuto(!auto); stop(); setTick(tick + 1); }}>{auto ? "❚❚ Pause" : "▶ Play"}</button>
              <div className="dots">{chapter.story.map((_, i) => <span key={i} className={i === panel ? "on" : i < panel ? "done" : ""} />)}</div>
            </div>
            <AutoStatus k={`s${panel}-${tick}`} />
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            {panel > 0 && <button className="btn ghost" onClick={() => setPanel(panel - 1)}>Back</button>}
            {!auto && (
              <button className="btn" style={{ flex: 1 }} onClick={() => { stop(); if (panel + 1 < chapter.story.length) setPanel(panel + 1); else { setLstep(0); setStep("learn"); } }}>Next</button>
            )}
          </div>
        </div>
      )}

      {step === "learn" && (
        <div className="fade-in" key={`l${lstep}`}>
          <div className="learnhead">
            <MooshakArt size={44} mood="excited" />
            <div>
              <div className="eyebrow">Learn · {lstep + 1} of {chapter.learn.length}</div>
              <div style={{ fontWeight: 900, fontSize: 17 }}>{chapter.power.name}</div>
            </div>
          </div>
          <div className="card demo-card" onClick={skip}><ChessDemoView demo={chapter.learn[lstep].demo} k={replay * 100 + lstep} /></div>
          <div className="storycard" style={{ marginTop: 10 }}>
            <p className="panel-text" style={{ margin: 0 }}>{clean(chapter.learn[lstep].t)}</p>
            <div className="row spread" style={{ marginTop: 10 }}>
              <button className="speak" onClick={() => { setReplay(replay + 1); setTick(tick + 1); }}>↻ Again</button>
              <button className="speak" onClick={() => { setAuto(!auto); stop(); setTick(tick + 1); }}>{auto ? "❚❚" : "▶"}</button>
              <div className="dots">{chapter.learn.map((_, i) => <span key={i} className={i === lstep ? "on" : i < lstep ? "done" : ""} />)}</div>
            </div>
            <AutoStatus k={`l${lstep}-${tick}`} />
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            {lstep > 0 && <button className="btn ghost" onClick={() => setLstep(lstep - 1)}>Back</button>}
            {(!auto || lstep + 1 === chapter.learn.length) && (
              <button className={`btn ${lstep + 1 === chapter.learn.length ? "pulse-btn" : ""}`} style={{ flex: 1 }} onClick={() => { stop(); if (lstep + 1 < chapter.learn.length) setLstep(lstep + 1); else setStep("guided"); }}>
                {lstep + 1 < chapter.learn.length ? "Next" : "Try it!"}
              </button>
            )}
          </div>
        </div>
      )}

      {step === "guided" && (
        <div className="fade-in">
          <div className="learnhead">
            <MooshakArt size={44} mood="happy" />
            <div>
              <div className="eyebrow">Try with Mooshak</div>
              <div style={{ fontWeight: 900, fontSize: 17 }}>{chapter.power.name}</div>
            </div>
          </div>
          <PuzzleView puzzle={guided} guided onDone={() => setStep("play")} />
          <div className="papa" style={{ marginTop: 14 }}>
            <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="14" cy="13" r="7" fill="#8d6e63" /><path d="M3 36 Q14 18 25 36 Z" fill="#2f6fd6" /><circle cx="29" cy="19" r="5" fill="#f4b183" /><path d="M21 37 Q29 24 37 37 Z" fill="#f28c28" /></svg>
            <div style={{ fontSize: 15, fontWeight: 700 }}><b>With Papa:</b> {chapter.talk}</div>
          </div>
        </div>
      )}

      {step === "play" && (
        <div>
          <div className="row spread" style={{ margin: "2px 0 8px" }}>
            <span className="pill">Game {pi + 1} of {play.length}</span>
            <div className="ladoobar" aria-label={`${pi} of ${play.length}`}>
              {play.map((_, i) => <span key={i} className={i < pi ? "on" : ""}><LaddooArt size={18} /></span>)}
            </div>
          </div>
          <PuzzleView
            key={pi}
            puzzle={play[pi]}
            onDone={(ok) => {
              const next = { tries: score.tries + 1, correct: score.correct + (ok ? 1 : 0), triedAgain: score.triedAgain || !ok };
              setScore(next);
              if (pi + 1 < play.length) setPi(pi + 1);
              else finish(next);
            }}
          />
        </div>
      )}

      {step === "reward" && <Reward chapter={chapter} reward={reward} score={score.tries ? score.correct / score.tries : null} />}
    </main>
  );
}

function Confetti() {
  const colors = ["#f28c28", "#d64545", "#2f6fd6", "#2e9d5b", "#f2c230"];
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} style={{ left: `${(i * 37) % 100}%`, background: colors[i % 5], animationDelay: `${(i % 9) * 0.12}s`, transform: `rotate(${i * 23}deg)` }} />
      ))}
    </div>
  );
}

function Reward({ chapter, reward, score }: { chapter: ChessChapter; reward: { stars: number; total: number; error?: string } | null; score: number | null }) {
  const passed = score === null || score >= PASS;
  if (!reward) return <p className="big center">Counting your stars...</p>;
  const before = reward.total >= 0 ? reward.total - reward.stars : -1;
  const newCard = before >= 0 && Math.floor(reward.total / STARS_PER_CARD) > Math.floor(before / STARS_PER_CARD) ? CARDS[Math.min(Math.floor(reward.total / STARS_PER_CARD) - 1, CARDS.length - 1)] : null;
  const arc = passed ? CHESS_ARCS.find((a) => a.ids[1] === chapter.id) : undefined;
  const next = CHESS.find((c) => c.id === chapter.id + 1);
  return (
    <div className="center fade-in" style={{ position: "relative" }}>
      <Confetti />
      <MooshakArt size={96} mood="excited" />
      <p className="big" style={{ margin: "4px 0" }}>{passed ? "You did it!" : "Great try!"}</p>
      {score !== null && (
        <div className={`scorecard pop ${passed ? "ok" : "again"}`}>
          <div className="pct">{Math.round(score * 100)}%</div>
          <div>{passed ? (next ? "Next chess game unlocked!" : "All done!") : <>Get <b>70%</b> to open the next one.<br />Play this one again tomorrow!</>}</div>
        </div>
      )}
      <div className="power-chip pop" style={{ margin: "10px auto" }}>
        <span className="power-ico">♞</span>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#8a5a1a", textTransform: "uppercase", letterSpacing: ".05em" }}>New chess power!</div>
          <div style={{ fontWeight: 900 }}>{chapter.power.name}</div>
          <div style={{ fontSize: 13, color: "#7a6a5a" }}>{chapter.power.desc}</div>
        </div>
      </div>
      <div className="row" style={{ justifyContent: "center", gap: 4, margin: "12px 0" }}>
        {Array.from({ length: reward.stars }, (_, k) => (
          <div key={k} className="pop" onAnimationStart={() => sfx.star()} style={{ animationDelay: `${0.4 + k * 0.2}s`, animationFillMode: "both" }}><ItemArt item="star" size={50} /></div>
        ))}
      </div>
      <p className="panel-text" style={{ margin: 0 }}>+{reward.stars} stars{reward.total >= 0 ? ` · ${reward.total} in your jar` : ""}</p>
      {newCard && (
        <div className="card pop" style={{ margin: "16px auto", maxWidth: 280 }}>
          <p className="title">New hero card!</p>
          <div className="row" style={{ justifyContent: "center", margin: 12 }}><CardPortrait name={newCard.name} color={newCard.color} size={96} /></div>
          <p className="big" style={{ margin: 0 }}>{displayName(newCard.name)}</p>
        </div>
      )}
      {arc && (
        <div className="card pop" style={{ margin: "16px auto", maxWidth: 320, borderColor: "#f2c230", background: "#fffbea" }}>
          {arc.id === "army" ? <div className="row" style={{ justifyContent: "center" }}><PieceArt c="w" k="R" size={80} /></div> : <RamArt size={80} />}
          <p className="title">Trophy: {arc.trophy}!</p>
          <p className="muted" style={{ margin: 0 }}>You finished {arc.title}.</p>
        </div>
      )}
      <p className="muted" style={{ fontWeight: 800 }}>{clean(chapter.teaser)}</p>
      {reward.error && <p className="muted" style={{ fontSize: 13 }}>Stars not saved (offline?). Papa can add them in Admin.</p>}
      <div className="row" style={{ justifyContent: "center", marginTop: 12, gap: 10 }}>
        <Link href="/chess" className="btn" style={{ textDecoration: "none" }}>Chess map</Link>
      </div>
    </div>
  );
}
