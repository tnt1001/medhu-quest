"use client";
// The Big Test: one question per skill, no levels, no hints. He can keep trying until he
// solves it, but only a FIRST-TRY answer counts: 2 = right first time, 0 = needed more tries
// (1 only when a 2-part question was half right first time). Same 0-2 scale as Papa's Helper
// Test, so it compares with the Day 1 baseline in Admin > Checks.
import { useEffect, useState } from "react";
import type { TestItem } from "@/content/quests";
import { sfx } from "@/lib/audio";
import { GamePlayer, HearAgain } from "./Games";
import type { Result } from "./common";

export interface TestScore { skill: string; label: string; check?: number; score: number }

export default function TestRunner({ items, onDone }: { items: TestItem[]; onDone: (r: Result) => void }) {
  const [at, setAt] = useState(0);
  const [scores, setScores] = useState<TestScore[]>([]);
  const [card, setCard] = useState(true);
  useEffect(() => { setCard(true); const t = setTimeout(() => setCard(false), 1100); return () => clearTimeout(t); }, [at]);
  const item = items[at];
  const done = (r: Result) => {
    const score = r.tries > 0 ? Math.round((2 * r.correct) / r.tries) : 0;
    const next = [...scores, { skill: item.skill, label: item.label, check: item.check, score }];
    setScores(next);
    if (at + 1 < items.length) { sfx.pop(); setAt(at + 1); }
    else {
      const correct = next.filter((s) => s.score === 2).length;
      onDone({ tries: next.length, correct, triedAgain: next.some((s) => s.score < 2), test: next } as Result);
    }
  };
  return (
    <div>
      <div className="hud">
        <span className="lv boss">TEST</span>
        <div className="bar"><i style={{ width: `${(at / items.length) * 100}%` }} /></div>
        <span className="combo">{at + 1}/{items.length}</span>
      </div>
      {card ? (
        <div className="test-card pop">
          <div className="eyebrow">Question {at + 1}</div>
          <div style={{ fontWeight: 900, fontSize: 24 }}>{item.label}</div>
        </div>
      ) : (
        <GamePlayer key={at} game={item.game} onDone={done} companion={false} />
      )}
      <HearAgain />
    </div>
  );
}

const MARK = (s: number) => (s === 2 ? "✓ first try" : s === 1 ? "½ half" : "✗ not first try");
export function TestReport({ scores }: { scores: TestScore[] }) {
  const firstTry = scores.filter((s) => s.score === 2).length;
  return (
    <div className="card pop" style={{ margin: "14px auto", maxWidth: 360, textAlign: "left" }}>
      <p className="title" style={{ fontSize: 18 }}>Report card: {firstTry}/{scores.length} first try</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "4px 10px", marginTop: 8, fontSize: 14 }}>
        {scores.map((s, k) => (
          <div key={k} style={{ display: "contents" }}>
            <span style={{ fontWeight: 700 }}>{s.label} <span className="muted">({s.skill})</span></span>
            <span style={{ fontWeight: 900, color: s.score === 2 ? "#2e9d5b" : s.score === 1 ? "#c96a10" : "#d64545" }}>{MARK(s.score)}</span>
          </div>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 12, margin: "8px 0 0" }}>Only first tries count. He still solved every question, but a ✗ means that skill needs more practice. Saved to Admin &gt; Checks as &quot;After Arc 3&quot;.</p>
    </div>
  );
}
