"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Board from "@/components/chess/Board";
import { HearAgain } from "@/components/games/Games";
import { CP, PIECE_NAME, promptFor, type ChessPuzzle } from "@/content/chess";
import { apply, attackersOf, botMove, inCheck, isMate, isStalemate, kingOf, legalFrom, other, parsePos, pawnRaceWinner, pseudoMoves, type Move, type Pos } from "@/lib/chess";
import { collectPar, sizeOf } from "@/lib/chessPuzzle";
import { ask, say, sfx } from "@/lib/audio";
import { clean } from "@/lib/phrases";
import { LaddooArt } from "@/components/chess/Pieces";

const MAX_PLIES = 120;

/** One chess mini-game. Calls onDone(firstTry) when it's finished. */
export default function PuzzleView({ puzzle, guided = false, onDone }: { puzzle: ChessPuzzle; guided?: boolean; onDone: (firstTry: boolean) => void }) {
  const size = sizeOf(puzzle);
  const rocks = puzzle.rocks ?? [];
  const start = useMemo(() => parsePos(puzzle.pieces), [puzzle]);
  const par = useMemo(() => (puzzle.kind === "collect" ? collectPar(puzzle) ?? 9 : 0), [puzzle]);
  const slack = par >= 3 ? 1 : 0;
  const whites = Object.keys(start).filter((s) => start[s].c === "w");
  const solo = whites.length === 1 ? whites[0] : null;

  const [pos, setPos] = useState<Pos>(start);
  const [history, setHistory] = useState<Pos[]>([]);
  const [items, setItems] = useState<string[]>(puzzle.items ?? []);
  const [selected, setSelected] = useState<string | null>(puzzle.kind === "moves" ? puzzle.from ?? null : solo);
  const [found, setFound] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [danger, setDanger] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [misses, setMisses] = useState(0);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { ok: boolean; text: string }>(null);
  const [plies, setPlies] = useState(0);
  const finished = useRef(false);

  const prompt = promptFor(puzzle);
  useEffect(() => { ask(prompt); }, [prompt]);

  const showDots = guided || misses > 0;
  const isGame = puzzle.kind === "race" || puzzle.kind === "battle";
  const goal = puzzle.kind === "race" ? "pawns" : "mate";

  const flash = (s: string, attackers: string[] = []) => {
    setWrong(s);
    setDanger(attackers);
    setTimeout(() => { setWrong(null); setDanger([]); }, 1300);
  };
  const miss = (s: string, line: string, attackers: string[] = []) => {
    sfx.wrong();
    setMisses((m) => m + 1);
    flash(s, attackers);
    say(line);
  };
  const finish = (ok: boolean, text: string, line: string) => {
    if (finished.current) return;
    finished.current = true;
    setDone({ ok, text });
    setSelected(null);
    if (ok) sfx.win(); else sfx.drop();
    say(line);
    if (!isGame) setTimeout(() => onDone(ok), 2200);
  };
  // Show a move, then put the board back (for a move that doesn't solve the puzzle).
  const tryAndUndo = (next: Pos, m: Move, s: string, line: string) => {
    setBusy(true);
    setPos(next);
    setLastMove(m);
    setTimeout(() => {
      setPos(pos);
      setLastMove(null);
      setBusy(false);
      miss(s, line);
    }, 900);
  };

  const whyNot = (from: string, to: string): { line: string; attackers: string[] } => {
    const p = pos[from];
    const pseudo = pseudoMoves(pos, from, size, rocks).find((m) => m.to === to);
    if (pseudo && kingOf(pos, p.c)) {
      const after = apply(pos, pseudo);
      const k = kingOf(after, p.c)!;
      return { line: inCheck(pos, p.c, size) ? CP.stillCheck : CP.danger, attackers: attackersOf(after, k, other(p.c), size) };
    }
    return { line: CP.cantGo, attackers: [] };
  };

  // ---- Race and battle: the bot plays black ----
  const botTurn = (now: Pos, ply: number) => {
    setBusy(true);
    setTimeout(() => {
      const m = botMove(now, size, goal, puzzle.bot ?? 1);
      if (!m) { setBusy(false); return; }
      const next = apply(now, m);
      setPos(next);
      setLastMove(m);
      setPlies(ply + 1);
      sfx.drop();
      setBusy(false);
      if (puzzle.kind === "race") {
        const w = pawnRaceWinner(next, "w", size);
        if (w) finish(w === "w", w === "w" ? "You win!" : "Ravan wins", w === "w" ? CP.raceWin : CP.raceLose);
        return;
      }
      if (isMate(next, "w", size)) finish(false, "Ravan wins", CP.battleLose);
      else if (isStalemate(next, "w", size) || ply + 1 >= MAX_PLIES) finish(false, "Draw", CP.draw);
      else if (inCheck(next, "w", size)) say(CP.ramCheck);
    }, 750);
  };

  const tap = (s: string) => {
    if (done || busy) return;
    const p = pos[s];

    if (puzzle.kind === "moves") {
      const from = puzzle.from!;
      if (s === from) return;
      const legal = legalFrom(pos, from, size, rocks).map((m) => m.to);
      if (legal.includes(s)) {
        if (found.includes(s)) return;
        sfx.right();
        const f = [...found, s];
        setFound(f);
        if (f.length === legal.length) finish(misses === 0, "Every square!", CP.foundAll);
      } else {
        const w = whyNot(from, s);
        miss(s, w.line, w.attackers);
      }
      return;
    }

    if (p && p.c === "w") { sfx.tap(); setSelected(s); return; }
    if (!selected) { sfx.tap(); return; }

    const m = legalFrom(pos, selected, size, rocks).find((x) => x.to === s);
    if (!m) {
      const w = whyNot(selected, s);
      miss(s, w.line, w.attackers);
      return;
    }
    const next = apply(pos, m);

    switch (puzzle.kind) {
      case "collect": {
        sfx.tap();
        setPos(next);
        setLastMove(m);
        setSelected(m.to);
        const left = items.filter((x) => x !== m.to);
        if (left.length < items.length) sfx.star();
        setItems(left);
        const n = moves + 1;
        setMoves(n);
        if (left.length === 0) {
          const ok = misses === 0 && n <= par + slack;
          finish(ok, ok ? "All laddoos!" : "Got them!", ok ? CP.gotAll : CP.tooMany);
        }
        return;
      }
      case "capture":
        if (!m.capture) return tryAndUndo(next, m, s, prompt);
        if (puzzle.target && m.to !== puzzle.target) return tryAndUndo(next, m, s, CP.notBiggest);
        setPos(next); setLastMove(m);
        return finish(misses === 0, "Captured!", CP.captured);
      case "mate":
        if (!isMate(next, "b", size)) return tryAndUndo(next, m, s, CP.notMate);
        setPos(next); setLastMove(m);
        return finish(misses === 0, "Checkmate!", CP.mated);
      case "escape":
        setPos(next); setLastMove(m);
        return finish(misses === 0, "Lord Ram is safe!", CP.saved);
      case "race":
      case "battle": {
        sfx.tap();
        setHistory((h) => [...h, pos]);
        setPos(next);
        setLastMove(m);
        setSelected(null);
        if (m.promo) say(CP.promote);
        const ply = plies + 1;
        setPlies(ply);
        if (puzzle.kind === "race") {
          const w = pawnRaceWinner(next, "b", size);
          if (w) return finish(w === "w", w === "w" ? "You win!" : "Ravan wins", w === "w" ? CP.raceWin : CP.raceLose);
        } else {
          if (isMate(next, "b", size)) return finish(true, "Checkmate! You win!", CP.battleWin);
          if (isStalemate(next, "b", size)) return finish(false, "Draw", CP.draw);
          if (inCheck(next, "b", size) && !m.promo) say(CP.check);
        }
        return botTurn(next, ply);
      }
    }
  };

  const undo = () => {
    if (busy || done || history.length === 0) return;
    sfx.swish();
    setPos(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    setLastMove(null);
    setSelected(null);
  };

  const dots = selected && puzzle.kind !== "moves" && (showDots || isGame) && !done ? legalFrom(pos, selected, size, rocks).map((m) => m.to) : [];
  const glow = puzzle.kind === "moves" && (guided || misses >= 2) && !done ? legalFrom(pos, puzzle.from!, size, rocks).map((m) => m.to).filter((x) => !found.includes(x)) : [];
  const wk = kingOf(pos, "w");
  const bk = kingOf(pos, "b");
  const check = wk && inCheck(pos, "w", size) ? wk : bk && inCheck(pos, "b", size) ? bk : null;
  const total = puzzle.kind === "moves" ? legalFrom(start, puzzle.from!, size, rocks).length : 0;

  return (
    <div className="fade-in">
      <HearAgain />
      <div className="cprompt">{clean(prompt)}</div>
      {puzzle.kind === "collect" && (
        <div className="cstatus">
          <span className="row" style={{ gap: 4 }}><LaddooArt size={22} /> {items.length} left</span>
          <span>Moves: <b>{moves}</b>{par ? <> · try in <b>{par}</b></> : null}</span>
        </div>
      )}
      {puzzle.kind === "moves" && <div className="cstatus"><span>Found <b>{found.length}</b> of <b>{total}</b></span></div>}
      {isGame && !done && (
        <div className="cstatus">
          <span className={`turnchip ${busy ? "bad" : "good"}`}>{busy ? "Ravan is thinking..." : "Your turn!"}</span>
          {history.length > 0 && <button className="speak" onClick={undo}>↶ Take back</button>}
        </div>
      )}
      <Board size={size} pos={pos} rocks={rocks} items={items} selected={puzzle.kind === "moves" ? puzzle.from : selected} dots={dots} glow={glow} found={found} wrong={wrong} danger={danger} check={check} lastMove={lastMove} onTap={tap} />
      {guided && !done && (
        <div className="hintbar" style={{ marginTop: 10 }}>💡 {puzzle.kind === "moves" ? `The glowing squares are where ${PIECE_NAME[pos[puzzle.from!].k]} can go. Tap them all!` : "Tap your piece. The dots show where it can go."}</div>
      )}
      {done && (
        <div className={`cdone pop ${done.ok ? "ok" : "again"}`}>
          {done.text}
          {isGame && <div style={{ marginTop: 10 }}><button className="btn" onClick={() => onDone(done.ok)}>Next</button></div>}
        </div>
      )}
      {isGame && !done && plies > 30 && (
        <p className="center" style={{ marginTop: 14 }}>
          <button className="skipbtn" onClick={() => finish(false, "Battle stopped", CP.draw)}>Papa: stop the game</button>
        </p>
      )}
    </div>
  );
}

