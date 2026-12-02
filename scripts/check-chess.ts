// Run: npx tsx scripts/check-chess.ts - checks every chess puzzle and demo is valid and solvable.
import { CHESS } from "../content/chess";
import { collectPar, problems, goodCaptures } from "../lib/chessPuzzle";
import { legalMoves, apply, isMate, parsePos } from "../lib/chess";
let bad = 0;
for (const ch of CHESS) {
  ch.puzzles.forEach((p, i) => {
    const pr = problems(p);
    const extra = p.kind === "collect" ? ` par=${collectPar(p)}` : p.kind === "capture" ? ` good=${goodCaptures(p)}` : p.kind === "mate" ? ` mates=${legalMoves(parsePos(p.pieces), "w", { w: p.size[0], h: p.size[1] }).filter((m) => isMate(apply(parsePos(p.pieces), m), "b", { w: p.size[0], h: p.size[1] })).map((m) => m.from + m.to)}` : "";
    if (pr.length) bad++;
    console.log(`${ch.id}.${i + 1} ${p.kind}${extra}${pr.length ? "  <-- " + pr.join("; ") : ""}`);
  });
  ch.learn.forEach((l, i) => {
    const d = l.demo;
    if (d.show && !d.pieces[d.show]) { bad++; console.log(`${ch.id} learn ${i + 1}: show square empty`); }
    if (d.move && !d.pieces[d.move[0]]) { bad++; console.log(`${ch.id} learn ${i + 1}: move from empty`); }
  });
}
console.log(bad ? `${bad} problems` : "all good");
process.exit(bad ? 1 : 0);
