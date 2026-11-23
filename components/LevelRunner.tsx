"use client";
// Runs a chapter's games as Level 1 -> Level 2 -> Boss, with a game-style HUD:
// level badge, progress bar, combo counter, star bursts on right answers and a shake on wrong ones.
import { useEffect, useMemo, useRef, useState } from "react";
import { GamePlayer } from "@/components/games/Games";
import { emptyResult, merge, type Result } from "@/components/games/common";
import type { Quest } from "@/content/quests";
import { countRounds, levelPlan, type Level } from "@/lib/levels";
import { say, sfx } from "@/lib/audio";
import { P } from "@/lib/phrases";


function Burst({ id }: { id: number }) {
  const colors = ["#ffd45e", "#ff8a3d", "#5fd38d", "#6fb3ff", "#ff6f91"];
  return (
    <div className="burst" key={id} aria-hidden="true">
      {Array.from({ length: 14 }, (_, k) => {
        const a = (k / 14) * Math.PI * 2;
        const d = 90 + (k % 3) * 30;
        return <i key={k} style={{ background: colors[k % 5], ["--x" as string]: `${Math.cos(a) * d}px`, ["--y" as string]: `${Math.sin(a) * d}px`, animationDelay: `${(k % 4) * 0.03}s` } as React.CSSProperties} />;
      })}
    </div>
  );
}

export default function LevelRunner({ quest, onDone }: { quest: Quest; onDone: (r: Result) => void }) {
  const plan = useMemo(() => levelPlan(quest, Date.now() & 0xffffffff), [quest]);
  const [levels, setLevels] = useState<Level[]>(() => [plan.level1()]);
  const [at, setAt] = useState(0);
  const [splash, setSplash] = useState(true);
  const [acc, setAcc] = useState<Result>(emptyResult());
  const [rights, setRights] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bursts, setBursts] = useState<number[]>([]);
  const [comboMsg, setComboMsg] = useState<{ id: number; text: string } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const est = useMemo(() => countRounds(levels[0].game) * 2 + 8, [levels]);
  const level = levels[at];

  useEffect(() => {
    if (!splash) return;
    sfx.whoosh();
    say(level.boss ? P.bossLevel : at === 0 ? P.level1 : P.level2);
    const t = setTimeout(() => setSplash(false), 2200);
    return () => clearTimeout(t);
  }, [splash, at, level.boss]);

  useEffect(() => {
    const right = () => {
      setRights((x) => x + 1);
      setCombo((c) => {
        const n = c + 1;
        if (n === 3 || n === 5 || n === 8 || n === 12) { setComboMsg({ id: Date.now(), text: n >= 8 ? `SUPER COMBO x${n}!` : `COMBO x${n}!` }); sfx.star(); }
        return n;
      });
      const id = Date.now() + Math.random();
      setBursts((b) => [...b.slice(-2), id]);
      setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 900);
    };
    const wrong = () => {
      setCombo(0);
      const el = rootRef.current;
      if (el) { el.classList.remove("screen-shake"); void el.offsetWidth; el.classList.add("screen-shake"); }
    };
    window.addEventListener("medhu:right", right);
    window.addEventListener("medhu:wrong", wrong);
    return () => { window.removeEventListener("medhu:right", right); window.removeEventListener("medhu:wrong", wrong); };
  }, []);

  const finishLevel = (r: Result) => {
    const total = merge(acc, r);
    setAcc(total);
    if (at === 0) { setLevels((l) => [...l, plan.level2(r.tries ? r.correct / r.tries : 1)]); setAt(1); setSplash(true); }
    else if (at === 1) { setLevels((l) => [...l, plan.boss()]); setAt(2); setSplash(true); }
    else onDone(total);
  };

  return (
    <div ref={rootRef}>
      <div className="hud">
        <span className={`lv ${level.boss ? "boss" : ""}`}>{level.boss ? "BOSS" : `LV ${at + 1}`}</span>
        <div className="bar"><i style={{ width: `${Math.min(100, (rights / est) * 100)}%` }} /></div>
        <span className={`combo ${combo >= 3 ? "hot" : ""}`}>{combo >= 2 ? `🔥${combo}` : `★${rights}`}</span>
      </div>
      {!splash && <GamePlayer key={at} game={level.game} onDone={finishLevel} />}
      {splash && (
        <div className="splash" onClick={() => setSplash(false)}>
          <div className="rays" />
          <div className="big-lv">{level.boss ? "BOSS!" : level.name.toUpperCase()}</div>
          <div className="sub">{level.sub}</div>
          <div className="row" style={{ gap: 6, marginTop: 8 }}>
            {[0, 1, 2].map((k) => <span key={k} style={{ width: 14, height: 14, borderRadius: 99, background: k < at ? "#5fd38d" : k === at ? "#ffd45e" : "rgba(255,255,255,.25)" }} />)}
          </div>
        </div>
      )}
      {bursts.map((id) => <Burst key={id} id={id} />)}
      {comboMsg && <div key={comboMsg.id} className="combo-pop">{comboMsg.text}</div>}
    </div>
  );
}
