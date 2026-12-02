// Chess track: Lord Ram vs Ravan, fought on a chess board. Standard chess pieces with their
// real names; the gods are mentors who teach a piece each (Ram: rook and king, Ganesha: bishop,
// Durga: queen, Hanuman: knight and pawns). One piece at a time, on small boards first (5x5, 5x6), then a mini battle on 6x6.
// Method (what works for 4-6 year olds): a story character for each piece, learn its move,
// then lots of short mini-games (find the moves, collect laddoos, capture an enemy piece) before
// any real game; check and checkmate come last.
import type { Scene } from "@/content/quests";
import type { Kind } from "@/lib/chess";

export type PuzzleKind = "moves" | "collect" | "capture" | "mate" | "escape" | "race" | "battle";

export interface ChessPuzzle {
  kind: PuzzleKind;
  /** [width, height] */
  size: [number, number];
  /** Square -> piece, e.g. { c3: "wR", e5: "bP" }. White (Lord Ram's army) is always at the bottom. */
  pieces: Record<string, string>;
  /** moves: the piece to show moves for. */
  from?: string;
  /** collect: laddoos to grab. */
  items?: string[];
  /** Rocks block the way (collect and moves only). */
  rocks?: string[];
  /** capture: the square that must be captured (the biggest enemy piece). Any capture counts if unset. */
  target?: string;
  /** race / battle: how strong the bot is (1 gentle - 3 sharp). */
  bot?: number;
}

export interface ChessDemo {
  size: [number, number];
  pieces: Record<string, string>;
  /** Show every move of the piece on this square. */
  show?: string;
  /** Or highlight these squares. */
  marks?: string[];
  /** Then slide a piece from -> to. */
  move?: [string, string];
  items?: string[];
  rocks?: string[];
}

export interface ChessChapter {
  id: number;
  title: string;
  costars: string[];
  piece: Kind | null;
  power: { name: string; desc: string };
  story: { t: string; s: Scene }[];
  learn: { t: string; demo: ChessDemo }[];
  talk: string;
  puzzles: ChessPuzzle[];
  teaser: string;
}

export const PIECE_NAME: Record<Kind, string> = {
  K: "the King",
  Q: "the Queen",
  R: "the Rook",
  B: "the Bishop",
  N: "the Knight",
  P: "the Pawn",
};

// What the narrator says for each mini-game. Every line here is voiced (see lib/phrases.ts).
// Lord Ram's army plays the white pieces; Ravan's army plays the dark pieces.
export const CP = {
  moves: (k: Kind) => `[curious] Where can ${PIECE_NAME[k]} go? Tap every square!`,
  collect: (k: Kind | null) => (k ? `[excited] Help ${PIECE_NAME[k]} grab all the laddoos!` : "[excited] Grab all the laddoos! Tap a piece, then tap where to go."),
  capture: "[dramatic] Ravan's piece! Tap your piece, then capture it!",
  captureBig: "[dramatic] Capture Ravan's BIGGEST piece!",
  mate: "[dramatic] Trap Ravan's king! Find checkmate in one move!",
  escape: "[gasps] Check! Ravan attacks your king! Save him!",
  race: "[excited] Pawn wars! Get one pawn to the other side!",
  battle: "[dramatic] The Battle of Lanka! Checkmate Ravan's king to win!",
  cantGo: "[warmly] Oops! It can't go there. Look again!",
  danger: "[gasps] Careful! Ravan's pieces can capture there!",
  stillCheck: "[gasps] Your king is still in danger! Try again.",
  notMate: "[warmly] Good move, but Ravan's king can still escape. Look for a trap!",
  notBiggest: "[warmly] Good capture! But there was a bigger one. Try again!",
  foundAll: "[excited] You found every square!",
  gotAll: "[excited] All the laddoos! Shabaash!",
  tooMany: "[warmly] You got them! Next time, try fewer moves.",
  captured: "[excited] Captured! Shabaash!",
  mated: "[excited] Checkmate! Ravan's king is trapped!",
  saved: "[excited] Your king is safe! Shabaash!",
  raceWin: "[excited] Your pawn made it! You win!",
  raceLose: "[warmly] Ravan's pawn got there first. Let's play again!",
  battleWin: "[excited] Checkmate! You won the Battle of Lanka!",
  battleLose: "[warmly] Ravan won this time. Champions practise and come back stronger!",
  draw: "[warmly] Nobody can move! It's a draw.",
  yourTurn: "[cheerfully] Your turn!",
  ravanTurn: "[mischievously] Ravan's turn...",
  check: "[excited] Check! Ravan's king is in danger!",
  ramCheck: "[gasps] Check! Save your king!",
  hint: "[warmly] Look for the glowing squares. They show where it can go.",
  promote: "[excited] Your pawn reached the end! It becomes a queen!",
  newPower: (name: string) => `[excited] You did it! New chess power: ${name}!`,
};

export function promptFor(p: ChessPuzzle): string {
  const mine = Object.entries(p.pieces).filter(([, v]) => v[0] === "w").map(([, v]) => v[1] as Kind);
  const solo = new Set(mine).size === 1 ? mine[0] : null;
  switch (p.kind) {
    case "moves": return CP.moves((p.pieces[p.from!]?.[1] ?? "R") as Kind);
    case "collect": return CP.collect(solo);
    case "capture": return p.target ? CP.captureBig : CP.capture;
    case "mate": return CP.mate;
    case "escape": return CP.escape;
    case "race": return CP.race;
    case "battle": return CP.battle;
  }
}

const L = (o: Partial<Scene> = {}): Scene => ({ bg: "lanka", ...o });
const C = (o: Partial<Scene> = {}): Scene => ({ bg: "camp", ...o });
const T = (o: Partial<Scene> = {}): Scene => ({ bg: "temple", ...o });
const Fo = (o: Partial<Scene> = {}): Scene => ({ bg: "forest", ...o });
const Ft = (o: Partial<Scene> = {}): Scene => ({ bg: "fort", ...o });
const B5: [number, number] = [5, 5];
const B56: [number, number] = [5, 6];

export interface ChessArc { id: string; title: string; costars: string; ids: [number, number]; trophy: string }

export const CHESS_ARCS: ChessArc[] = [
  { id: "army", title: "Meet the Pieces", costars: "Lord Ram, Lord Ganesha, Goddess Durga, Lord Hanuman", ids: [101, 110], trophy: "Golden Rook" },
  { id: "lanka", title: "Battle for Lanka", costars: "Lord Ram vs Ravan", ids: [111, 114], trophy: "Chess Crown" },
];

export const CHESS: ChessChapter[] = [
  {
    id: 101, title: "Meet the Rook", costars: ["Ram", "Mooshak"], piece: "R",
    power: { name: "Rook Roads", desc: "The rook moves in straight lines: up, down, left, right, as far as it likes." },
    story: [
      { t: "[dramatic] Ravan sends a message to Lord Ram: no more war with arrows. Let's fight on the magic board. CHESS!", s: L({ cast: ["ravan"], big: "♔ ♕ ♖" }) },
      { t: "[gasps] Whoever wins the chess battle wins Lanka! And Ravan is VERY good at chess.", s: L({ cast: ["ravan"] }) },
      { t: "[excited] Lord Ram needs a clever chess commander. Medhu, that's YOU! Lord Ram will teach you each piece.", s: C({ cast: ["ram"] }) },
      { t: "[cheerfully] First piece: the ROOK. It looks like a fort tower, and it zooms on straight roads!", s: C({ cast: ["ram", "hanuman"], big: "♖" }) },
    ],
    learn: [
      { t: "[warmly] This is the chess board. It has little squares, light and dark, like a carpet.", demo: { size: B5, pieces: {}, marks: ["a1", "c1", "e1", "b2", "d2", "a3", "c3", "e3", "b4", "d4", "a5", "c5", "e5"] } },
      { t: "[excited] The rook moves in straight lines. Up, down, left and right. As far as it likes!", demo: { size: B5, pieces: { c3: "wR" }, show: "c3" } },
      { t: "[cheerfully] Watch! Zoom, all the way to the top!", demo: { size: B5, pieces: { c3: "wR" }, show: "c3", move: ["c3", "c5"] } },
      { t: "[excited] A laddoo! The rook drives straight to it and grabs it. Yum!", demo: { size: B5, pieces: { a1: "wR" }, items: ["a4"], move: ["a1", "a4"] } },
    ],
    talk: "On a real board, put a rook in the middle. Medhu runs a finger along its four straight roads.",
    puzzles: [
      { kind: "moves", size: B5, pieces: { c3: "wR" }, from: "c3" },
      { kind: "moves", size: B5, pieces: { a1: "wR" }, from: "a1" },
      { kind: "collect", size: B5, pieces: { a1: "wR" }, items: ["a5"] },
      { kind: "collect", size: B5, pieces: { c3: "wR" }, items: ["e3"] },
      { kind: "moves", size: B5, pieces: { d2: "wR" }, from: "d2" },
      { kind: "collect", size: B5, pieces: { b2: "wR" }, items: ["b5", "e5"] },
      { kind: "collect", size: B5, pieces: { a1: "wR" }, items: ["a4", "d4"] },
      { kind: "collect", size: B5, pieces: { e1: "wR" }, items: ["a1", "a5"] },
      { kind: "collect", size: B5, pieces: { c1: "wR" }, items: ["c4", "a4", "a1"] },
    ],
    teaser: "[mischievously] Next: rocks on the road, and Ravan's first pieces!",
  },
  {
    id: 102, title: "Rocks and enemies", costars: ["Ram", "Ravan"], piece: "R",
    power: { name: "Rook Capture", desc: "The rook can't go through anything, but it can capture an enemy piece in its way." },
    story: [
      { t: "[mischievously] Ravan laughs, ha ha ha! He throws big rocks onto the board to block your rook!", s: L({ cast: ["ravan"], big: "🪨" }) },
      { t: "[gasps] And he puts his own pieces in the way. His army is the dark one!", s: L({ cast: ["ravan"], mood: "confused" }) },
      { t: "[dramatic] Lord Ram says: a rook never goes through rocks. But it CAN capture an enemy piece!", s: C({ cast: ["ram"] }) },
    ],
    learn: [
      { t: "[warmly] A rock blocks the road. The rook stops before it. It can't jump!", demo: { size: B5, pieces: { c1: "wR" }, rocks: ["c3"], show: "c1" } },
      { t: "[excited] An enemy on the road? The rook moves onto its square and captures it. Gone!", demo: { size: B5, pieces: { a1: "wR", a4: "bP" }, show: "a1", move: ["a1", "a4"] } },
      { t: "[whispers] But the rook can't jump over an enemy. It stops right there.", demo: { size: B5, pieces: { a1: "wR", a3: "bP" }, show: "a1" } },
    ],
    talk: "Put a coin on a real board as a rock. Ask: where can the rook go now?",
    puzzles: [
      { kind: "moves", size: B5, pieces: { c1: "wR" }, rocks: ["c3", "e1"], from: "c1" },
      { kind: "capture", size: B5, pieces: { a1: "wR", a4: "bP" } },
      { kind: "moves", size: B5, pieces: { b2: "wR", b4: "bP" }, rocks: ["d2"], from: "b2" },
      { kind: "collect", size: B5, pieces: { a1: "wR" }, rocks: ["a3"], items: ["a5"] },
      { kind: "capture", size: B5, pieces: { b2: "wR", b5: "bN", e4: "bP" } },
      { kind: "collect", size: B5, pieces: { c1: "wR" }, rocks: ["c3", "b2"], items: ["c5"] },
      { kind: "capture", size: B5, pieces: { e5: "wR", c3: "bP", e2: "bP" } },
      { kind: "collect", size: B5, pieces: { a1: "wR", a5: "bP" }, items: ["e5"] },
    ],
    teaser: "[excited] Next: Lord Ganesha shows you the bishop!",
  },
  {
    id: 103, title: "Meet the Bishop", costars: ["Ganesha", "Mooshak"], piece: "B",
    power: { name: "Bishop Slant", desc: "The bishop moves slanted, corner to corner, and stays on its own colour." },
    story: [
      { t: "[excited] Lord Ganesha comes to help Lord Ram! He is the cleverest of all, and he loves the BISHOP.", s: T({ cast: ["ganesha"], big: "♗" }) },
      { t: "[curious] The bishop doesn't move straight like the rook. It moves SLANTED, corner to corner!", s: T({ cast: ["ganesha", "mooshak"], mood: "confused" }) },
      { t: "[whispers] And Lord Ganesha knows its secret: a bishop always stays on the same colour. Let's learn!", s: T({ cast: ["mooshak"], mood: "thinking" }) },
    ],
    learn: [
      { t: "[warmly] The bishop moves slanted, from corner to corner. Four slanted paths!", demo: { size: B5, pieces: { c3: "wB" }, show: "c3" } },
      { t: "[excited] Swoosh! From the bottom all the way up the slant!", demo: { size: B5, pieces: { a1: "wB" }, show: "a1", move: ["a1", "e5"] } },
      { t: "[whispers] Look at the colour. The bishop started on dark, and it is STILL on dark. Always!", demo: { size: B5, pieces: { c1: "wB" }, show: "c1", move: ["c1", "e3"] } },
    ],
    talk: "Put a bishop on a dark square. Ask: can it ever reach a light square? (No!)",
    puzzles: [
      { kind: "moves", size: B5, pieces: { c3: "wB" }, from: "c3" },
      { kind: "collect", size: B5, pieces: { c1: "wB" }, items: ["e3"] },
      { kind: "moves", size: B5, pieces: { a1: "wB" }, from: "a1" },
      { kind: "collect", size: B5, pieces: { a1: "wB" }, items: ["e5"] },
      { kind: "moves", size: B5, pieces: { d2: "wB" }, from: "d2" },
      { kind: "collect", size: B5, pieces: { c1: "wB" }, items: ["a3", "c5"] },
      { kind: "collect", size: B5, pieces: { b1: "wB" }, items: ["c2", "e4"] },
      { kind: "capture", size: B5, pieces: { c1: "wB", e3: "bP", c3: "bP" } },
    ],
    teaser: "[excited] Next: the rook and the bishop team up!",
  },
  {
    id: 104, title: "Team up!", costars: ["Ram", "Ganesha"], piece: null,
    power: { name: "Team Power", desc: "Choose the right piece: straight for the rook, slanted for the bishop." },
    story: [
      { t: "[dramatic] Ravan's pieces are everywhere! One piece is not enough.", s: L({ cast: ["ravan"] }) },
      { t: "[excited] Lord Ram and Lord Ganesha team up. The rook and the bishop work together! Straight and slanted!", s: C({ cast: ["ram", "hanuman"], big: "♖ ♗" }) },
      { t: "[curious] Your job: pick the right piece for each enemy. Ready, commander?", s: C({ cast: ["ram"] }) },
    ],
    learn: [
      { t: "[warmly] Tap your piece first. Then tap where it should go.", demo: { size: B5, pieces: { a1: "wR", e1: "wB" }, show: "a1" } },
      { t: "[curious] This enemy is on a slant. Only the bishop can catch it!", demo: { size: B5, pieces: { a1: "wR", c1: "wB", e3: "bP" }, show: "c1", move: ["c1", "e3"] } },
      { t: "[whispers] Pieces can't go through their own friends either. A friend blocks the road too.", demo: { size: B5, pieces: { c3: "wB", e5: "wR" }, show: "c3" } },
    ],
    talk: "Set up a rook and a bishop and one enemy pawn. Ask: which one can capture it?",
    puzzles: [
      { kind: "collect", size: B5, pieces: { a1: "wR", e1: "wB" }, items: ["a5", "c3"] },
      { kind: "capture", size: B5, pieces: { a1: "wR", c1: "wB", a4: "bN" } },
      { kind: "capture", size: B5, pieces: { a1: "wR", c1: "wB", e3: "bP" } },
      { kind: "moves", size: B5, pieces: { c3: "wB", e5: "wR", a1: "bP" }, from: "c3" },
      { kind: "moves", size: B5, pieces: { b2: "wR", b4: "wB", e2: "bP" }, from: "b2" },
      { kind: "capture", size: B5, pieces: { a5: "wB", e5: "wR", c3: "bR", e1: "bB" } },
      { kind: "collect", size: B5, pieces: { c1: "wR", a1: "wB" }, items: ["c5", "d4", "e5"] },
      { kind: "capture", size: B5, pieces: { b1: "wR", d1: "wB", b5: "bP", a4: "bP" } },
    ],
    teaser: "[dramatic] Next: Goddess Durga brings the most powerful piece!",
  },
  {
    id: 105, title: "Meet the Queen", costars: ["Durga"], piece: "Q",
    power: { name: "Queen Power", desc: "The queen moves straight AND slanted, as far as she likes." },
    story: [
      { t: "[dramatic] Ravan's army is winning! Lord Ram calls for help...", s: L({ cast: ["ravan"] }) },
      { t: "[excited] ROAR! Goddess Durga rides in on her lion! She brings the most powerful piece on the board: the QUEEN!", s: Fo({ cast: ["durga", "lion"], big: "♕" }) },
      { t: "[whispers] Goddess Durga tells her secret: the queen moves like the rook AND like the bishop. Straight and slanted!", s: Fo({ cast: ["durga"], big: "+ ×" }) },
    ],
    learn: [
      { t: "[excited] Straight like the rook, slanted like the bishop. Eight roads!", demo: { size: B5, pieces: { c3: "wQ" }, show: "c3" } },
      { t: "[cheerfully] Zoom! Corner to corner in one move!", demo: { size: B5, pieces: { a1: "wQ" }, show: "a1", move: ["a1", "e5"] } },
      { t: "[warmly] But even the queen can't go through rocks or jump over anyone.", demo: { size: B5, pieces: { c3: "wQ" }, rocks: ["c4", "d4", "d3"], show: "c3" } },
    ],
    talk: "Put a queen in the middle. Count her roads together: up, down, left, right, and four slants.",
    puzzles: [
      { kind: "moves", size: B5, pieces: { c3: "wQ" }, from: "c3" },
      { kind: "collect", size: B5, pieces: { a1: "wQ" }, items: ["e5"] },
      { kind: "moves", size: B5, pieces: { a1: "wQ" }, from: "a1" },
      { kind: "collect", size: B5, pieces: { a1: "wQ" }, items: ["a5", "e1"] },
      { kind: "capture", size: B5, pieces: { c3: "wQ", e5: "bR" } },
      { kind: "moves", size: B5, pieces: { e2: "wQ" }, rocks: ["c4"], from: "e2" },
      { kind: "collect", size: B5, pieces: { c1: "wQ" }, items: ["a3", "e3", "c5"] },
      { kind: "collect", size: B5, pieces: { b1: "wQ" }, rocks: ["b3", "c2"], items: ["b5"] },
    ],
    teaser: "[mischievously] Next: Ravan's big pieces! Catch the biggest!",
  },
  {
    id: 106, title: "Catch the biggest!", costars: ["Durga", "Ravan"], piece: "Q",
    power: { name: "Big Catch", desc: "Capture the biggest piece you can: a rook or queen is worth more than a pawn." },
    story: [
      { t: "[dramatic] Ravan puts out small pawns and BIG rooks and queens!", s: L({ cast: ["ravan"] }) },
      { t: "[curious] Your queen can capture one at a time. Which one should she take?", s: Fo({ cast: ["durga", "lion"] }) },
      { t: "[excited] Goddess Durga says: the BIGGEST one! A rook is worth five pawns. A queen is worth even more!", s: Fo({ cast: ["durga"], big: "5 > 1" }) },
    ],
    learn: [
      { t: "[warmly] A pawn is small. A rook is big. The queen is the biggest of all!", demo: { size: B5, pieces: { a3: "bP", c3: "bR", e3: "bQ" } } },
      { t: "[excited] Two enemies to catch. The queen takes the big rook, not the little pawn!", demo: { size: B5, pieces: { c3: "wQ", c5: "bP", e5: "bR" }, show: "c3", move: ["c3", "e5"] } },
    ],
    talk: "Play \"which is worth more?\" with real pieces: pawn 1, knight and bishop 3, rook 5, queen 9.",
    puzzles: [
      { kind: "capture", size: B5, pieces: { c3: "wQ", c5: "bP", e5: "bR" }, target: "e5" },
      { kind: "capture", size: B5, pieces: { a1: "wR", a4: "bP", e1: "bQ" }, target: "e1" },
      { kind: "capture", size: B5, pieces: { c1: "wB", a3: "bP", e3: "bN" }, target: "e3" },
      { kind: "capture", size: B5, pieces: { c3: "wQ", a5: "bR", c1: "bP", e3: "bB" }, target: "a5" },
      { kind: "moves", size: B5, pieces: { b2: "wQ", b4: "bP", d4: "bR" }, from: "b2" },
      { kind: "capture", size: B5, pieces: { a1: "wQ", a5: "bN", e5: "bQ", e1: "bP" }, target: "e5" },
      { kind: "capture", size: B5, pieces: { a1: "wR", c1: "wB", a3: "bP", e3: "bR" }, target: "e3" },
      { kind: "collect", size: B5, pieces: { e1: "wQ", c3: "bP" }, items: ["a1", "a5"] },
    ],
    teaser: "[excited] Next: Lord Hanuman shows you the knight!",
  },
  {
    id: 107, title: "Meet the Knight", costars: ["Hanuman"], piece: "N",
    power: { name: "Knight's L-Jump", desc: "Two steps and a turn, like the letter L. The knight jumps over anyone!" },
    story: [
      { t: "[excited] Jai Hanuman! Lord Hanuman joins Lord Ram's side. He has a favourite piece: the KNIGHT!", s: C({ cast: ["hanuman"], big: "♘" }) },
      { t: "[gasps] Lord Hanuman says: the knight is like me. It doesn't walk on roads. It LEAPS over everyone!", s: C({ cast: ["hanuman"], big: "LEAP!" }) },
      { t: "[whispers] The knight's jump is shaped like the letter L. Two steps, then one turn. Let's learn!", s: C({ cast: ["hanuman", "ram"], big: "L" }) },
    ],
    learn: [
      { t: "[warmly] Two steps up, then one step to the side. That's an L! Hop!", demo: { size: B5, pieces: { c1: "wN" }, marks: ["c2", "c3", "d3"], move: ["c1", "d3"] } },
      { t: "[excited] From the middle, the knight can jump to eight squares. Look, they make a circle!", demo: { size: B5, pieces: { c3: "wN" }, show: "c3" } },
      { t: "[gasps] And it jumps right over its friends! Nobody can block the knight.", demo: { size: B5, pieces: { c3: "wN", b3: "wP", c2: "wP", d3: "wP", c4: "wP", b2: "wP", d2: "wP", b4: "wP", d4: "wP" }, show: "c3" } },
    ],
    talk: "Make an L on a real board with your fingers: two squares, then turn one. Let Medhu jump the knight.",
    puzzles: [
      { kind: "moves", size: B5, pieces: { c3: "wN" }, from: "c3" },
      { kind: "collect", size: B5, pieces: { a1: "wN" }, items: ["b3"] },
      { kind: "moves", size: B5, pieces: { a1: "wN" }, from: "a1" },
      { kind: "collect", size: B5, pieces: { a1: "wN" }, items: ["c2"] },
      { kind: "moves", size: B5, pieces: { b2: "wN" }, from: "b2" },
      { kind: "collect", size: B5, pieces: { c3: "wN" }, items: ["e4", "c5"] },
      { kind: "moves", size: B5, pieces: { c3: "wN", b3: "wP", c2: "wP", d3: "wP", c4: "wP" }, from: "c3" },
      { kind: "capture", size: B5, pieces: { c1: "wN", d3: "bP" } },
    ],
    teaser: "[excited] Next: the knight's big jump!",
  },
  {
    id: 108, title: "The knight's big jump", costars: ["Hanuman", "Ravan"], piece: "N",
    power: { name: "Jump Planner", desc: "Plan the knight's jumps to reach far squares." },
    story: [
      { t: "[dramatic] Lord Hanuman once jumped all the way across the sea to Lanka!", s: { bg: "sea", cast: ["hanuman"] } },
      { t: "[gasps] Now Ravan hides his pieces behind walls on the board!", s: L({ cast: ["ravan"] }) },
      { t: "[excited] Walls can't stop a knight. Plan its jumps like Lord Hanuman, commander!", s: L({ cast: ["hanuman"], big: "Jai!" }) },
    ],
    learn: [
      { t: "[curious] Some squares are far away. The knight needs two jumps. Hop... and hop!", demo: { size: B5, pieces: { a1: "wN" }, items: ["c5"], marks: ["b3"], move: ["a1", "b3"] } },
      { t: "[excited] Rocks? The knight jumps right over them!", demo: { size: B5, pieces: { b1: "wN" }, rocks: ["b2", "c2", "a2"], show: "b1" } },
    ],
    talk: "Hide a sweet on a real board. How many knight jumps to reach it?",
    puzzles: [
      { kind: "collect", size: B5, pieces: { a1: "wN" }, items: ["c5"] },
      { kind: "capture", size: B5, pieces: { e1: "wN", d3: "bR", c2: "bP" }, target: "d3" },
      { kind: "collect", size: B5, pieces: { b1: "wN" }, rocks: ["b2", "c2", "a2"], items: ["c3", "e4"] },
      { kind: "capture", size: B5, pieces: { c3: "wN", b5: "bQ", d4: "bP", a4: "bP" }, target: "b5" },
      { kind: "collect", size: B5, pieces: { a1: "wN" }, items: ["b3", "d4"] },
      { kind: "capture", size: B5, pieces: { a3: "wN", a1: "wR", b5: "bP", e1: "bB" } },
      { kind: "collect", size: B5, pieces: { e1: "wN" }, items: ["e3", "a5"] },
      { kind: "capture", size: B5, pieces: { d2: "wN", c1: "wB", b3: "bP", e4: "bR" }, target: "e4" },
    ],
    teaser: "[cheerfully] Next: meet the pawns!",
  },
  {
    id: 109, title: "Meet the Pawns", costars: ["Hanuman", "Ram"], piece: "P",
    power: { name: "Pawn March", desc: "Pawns march forward one step (two on their first move), and capture slanted." },
    story: [
      { t: "[excited] Lord Hanuman brings the Vanar Sena, the brave monkey army! On the board, they play the PAWNS.", s: C({ cast: ["hanuman"], items: { item: "vanara", n: 6, on: "floor" } }) },
      { t: "[curious] Pawns are small, but brave. They only march FORWARD, never back.", s: C({ cast: ["ram"], items: { item: "vanara", n: 4, on: "floor" } }) },
      { t: "[gasps] And if a pawn reaches the very end of the board... it becomes a QUEEN!", s: Fo({ cast: ["durga"], big: "♙ → ♕" }) },
    ],
    learn: [
      { t: "[warmly] A pawn marches one step forward. On its very first move, it may march two!", demo: { size: B56, pieces: { c2: "wP" }, show: "c2", move: ["c2", "c4"] } },
      { t: "[curious] An enemy right in front? The pawn is stuck! It can't push it.", demo: { size: B56, pieces: { c3: "wP", c4: "bP" }, show: "c3" } },
      { t: "[excited] But it captures SLANTED, one step. Hi-yaa!", demo: { size: B56, pieces: { c3: "wP", d4: "bP" }, show: "c3", move: ["c3", "d4"] } },
      { t: "[dramatic] It reaches the end... and becomes a queen!", demo: { size: B56, pieces: { b5: "wP" }, show: "b5", move: ["b5", "b6"] } },
    ],
    talk: "March real pawns up the board. Point: \"Straight to walk, slanted to capture.\"",
    puzzles: [
      { kind: "moves", size: B56, pieces: { b2: "wP" }, from: "b2" },
      { kind: "moves", size: B56, pieces: { c3: "wP", c4: "bP", b4: "bP", d4: "bN" }, from: "c3" },
      { kind: "capture", size: B56, pieces: { c3: "wP", d4: "bP" } },
      { kind: "collect", size: B56, pieces: { c5: "wP" }, items: ["c6"] },
      { kind: "moves", size: B56, pieces: { d3: "wP", d4: "bP", e4: "bN" }, from: "d3" },
      { kind: "capture", size: B56, pieces: { b3: "wP", e3: "wP", a4: "bP", c4: "bR" }, target: "c4" },
      { kind: "collect", size: B56, pieces: { a2: "wP" }, items: ["a6"] },
      { kind: "capture", size: B56, pieces: { d5: "wP", c6: "bQ", e6: "bP" }, target: "c6" },
    ],
    teaser: "[excited] Next: Pawn Wars! A race against Ravan's pawns!",
  },
  {
    id: 110, title: "Pawn Wars", costars: ["Hanuman", "Ravan"], piece: "P",
    power: { name: "Pawn Warrior", desc: "You raced your pawns against Ravan's pawns." },
    story: [
      { t: "[dramatic] Ravan lines up his pawns on one side. Your pawns on the other!", s: L({ cast: ["ravan"] }) },
      { t: "[excited] It's a race! First pawn to reach the other side WINS!", s: C({ cast: ["hanuman"], big: "Race!" }) },
      { t: "[whispers] Lord Hanuman's tip: capture Ravan's pawns when you can. And don't let them sneak past!", s: C({ cast: ["hanuman", "ram"], mood: "thinking" }) },
    ],
    learn: [
      { t: "[warmly] You move one pawn, then Ravan moves one. Turn by turn.", demo: { size: [3, 5], pieces: { a2: "wP", b2: "wP", c2: "wP", a4: "bP", b4: "bP", c4: "bP" }, move: ["b2", "b3"] } },
      { t: "[excited] Capture slanted to open a path. Then march to the end!", demo: { size: [3, 5], pieces: { b3: "wP", a4: "bP", c4: "bP" }, show: "b3", move: ["b3", "a4"] } },
    ],
    talk: "Play pawn wars on a real board with only pawns. Take turns. First to the other side wins.",
    puzzles: [
      { kind: "capture", size: B56, pieces: { c4: "wP", b5: "bP", d5: "bP", c5: "bP" } },
      { kind: "collect", size: B56, pieces: { e4: "wP", d5: "bP" }, items: ["d6"] },
      { kind: "moves", size: B56, pieces: { b4: "wP", a5: "bP", c5: "bR", b5: "bP" }, from: "b4" },
      { kind: "race", size: [3, 5], pieces: { a2: "wP", b2: "wP", c2: "wP", a4: "bP", b4: "bP", c4: "bP" }, bot: 1 },
      { kind: "capture", size: B56, pieces: { b2: "wP", d2: "wP", c3: "bP", a5: "bP" } },
      { kind: "race", size: [5, 6], pieces: { a2: "wP", b2: "wP", c2: "wP", d2: "wP", e2: "wP", a5: "bP", b5: "bP", c5: "bP", d5: "bP", e5: "bP" }, bot: 1 },
    ],
    teaser: "[gasps] Next: the most important piece, the king!",
  },
  {
    id: 111, title: "Meet the King", costars: ["Ram"], piece: "K",
    power: { name: "King's Step", desc: "The king moves one step any way, and never into danger." },
    story: [
      { t: "[dramatic] Now the most important piece of all: the KING. Lord Ram says: protect your king, always!", s: C({ cast: ["ram"], big: "♔" }) },
      { t: "[curious] The king moves only ONE step at a time. Any way he likes!", s: C({ cast: ["ram", "hanuman"] }) },
      { t: "[whispers] But listen! He must NEVER step where Ravan's pieces can capture him. Let's learn!", s: L({ cast: ["ram", "ravan"] }) },
    ],
    learn: [
      { t: "[warmly] One step: up, down, sideways or slanted. Like a little box around him.", demo: { size: B5, pieces: { c3: "wK" }, show: "c3" } },
      { t: "[gasps] Ravan's rook guards this whole road. Your king can't step onto it!", demo: { size: B5, pieces: { c2: "wK", e3: "bR" }, show: "c2", marks: ["a3", "b3", "c3", "d3"] } },
      { t: "[excited] Safe squares only. Step, step, and grab the laddoo!", demo: { size: B5, pieces: { a1: "wK" }, items: ["b2"], move: ["a1", "b2"] } },
    ],
    talk: "Put the king in the middle of a real board. Medhu touches all 8 squares around it.",
    puzzles: [
      { kind: "moves", size: B5, pieces: { c3: "wK" }, from: "c3" },
      { kind: "moves", size: B5, pieces: { a1: "wK" }, from: "a1" },
      { kind: "collect", size: B5, pieces: { a1: "wK" }, items: ["c3"] },
      { kind: "moves", size: B5, pieces: { c2: "wK", e3: "bR" }, from: "c2" },
      { kind: "moves", size: B5, pieces: { b2: "wK", d5: "bB" }, from: "b2" },
      { kind: "collect", size: B5, pieces: { a1: "wK" }, items: ["b3", "d3"] },
      { kind: "moves", size: B5, pieces: { c1: "wK", a3: "bR", e2: "bP" }, from: "c1" },
      { kind: "capture", size: B5, pieces: { c3: "wK", d4: "bP" } },
    ],
    teaser: "[dramatic] Next: Ravan attacks your king! CHECK!",
  },
  {
    id: 112, title: "Check! Save the King!", costars: ["Ram", "Ravan"], piece: "K",
    power: { name: "Check Escape", desc: "When the king is attacked, it's check! Run away, block, or capture." },
    story: [
      { t: "[dramatic] Ravan aims a piece straight at your king! That's called CHECK!", s: L({ cast: ["ravan"], big: "CHECK!" }) },
      { t: "[gasps] Lord Ram says: when your king is in check, you MUST save him right away!", s: C({ cast: ["ram"] }) },
      { t: "[excited] Three ways to save him: run away, block the attack, or capture the attacker!", s: C({ cast: ["ram", "hanuman"], big: "1 2 3" }) },
    ],
    learn: [
      { t: "[warmly] Way one: RUN! The king steps out of the attack.", demo: { size: B5, pieces: { c1: "wK", c5: "bR" }, marks: ["c2", "c3", "c4"], move: ["c1", "d2"] } },
      { t: "[excited] Way two: BLOCK! Another piece jumps in the way to protect him.", demo: { size: B5, pieces: { a1: "wK", c3: "wR", e1: "bR", a2: "wP", b2: "wP" }, marks: ["b1", "c1", "d1"], move: ["c3", "c1"] } },
      { t: "[dramatic] Way three: CAPTURE the attacker! Gone!", demo: { size: B5, pieces: { a1: "wK", a2: "bQ" }, move: ["a1", "a2"] } },
    ],
    talk: "Make a check with real pieces. Ask Medhu for all three ways out: run, block, capture.",
    puzzles: [
      { kind: "escape", size: B5, pieces: { c1: "wK", c5: "bR" } },
      { kind: "escape", size: B5, pieces: { a1: "wK", a2: "bQ" } },
      { kind: "escape", size: B5, pieces: { a1: "wK", a2: "wP", b2: "wP", c3: "wR", e1: "bR" } },
      { kind: "escape", size: B5, pieces: { e3: "wK", c5: "bB", a3: "bR" } },
      { kind: "escape", size: B5, pieces: { a1: "wK", b2: "wP", a5: "bR", d4: "wB" } },
      { kind: "escape", size: B5, pieces: { c1: "wK", e3: "bB", b2: "wP", d1: "bR", d2: "wQ" } },
      { kind: "escape", size: B5, pieces: { e1: "wK", e2: "wP", b4: "bB", b1: "wN" } },
    ],
    teaser: "[dramatic] Next: turn the tables. CHECKMATE Ravan's king!",
  },
  {
    id: 113, title: "Checkmate!", costars: ["Ram", "Durga"], piece: "Q",
    power: { name: "Checkmate Trap", desc: "Check the enemy king so it has no way out. That's checkmate - you win!" },
    story: [
      { t: "[excited] Now it's YOUR turn to attack! Your army surrounds Ravan's king!", s: L({ cast: ["ram", "ravan"] }) },
      { t: "[curious] If Ravan's king is in check and can't run, can't block, and can't capture... it's CHECKMATE!", s: L({ cast: ["ravan"], big: "?" }) },
      { t: "[dramatic] Checkmate wins the whole game! Goddess Durga says: let's set the trap!", s: Fo({ cast: ["durga", "lion"], big: "MATE!" }) },
    ],
    learn: [
      { t: "[warmly] Ravan's king is stuck in the corner. Your king guards the squares in front of him.", demo: { size: B5, pieces: { a5: "bK", a3: "wK", e1: "wR" }, marks: ["a4", "b4"] } },
      { t: "[dramatic] The rook zooms to the top. Check! Ravan's king can't go anywhere. CHECKMATE!", demo: { size: B5, pieces: { a5: "bK", a3: "wK", e1: "wR" }, move: ["e1", "e5"] } },
    ],
    talk: "Set up king + rook vs lone king in a corner on a real board. Let Medhu find the checkmate.",
    puzzles: [
      { kind: "mate", size: B5, pieces: { a5: "bK", a3: "wK", e1: "wR" } },
      { kind: "mate", size: B5, pieces: { c5: "bK", b4: "bP", c4: "bP", d4: "bP", a1: "wR", e1: "wK" } },
      { kind: "mate", size: B5, pieces: { c5: "bK", c3: "wK", e1: "wQ" } },
      { kind: "mate", size: B5, pieces: { e5: "bK", e3: "wK", b1: "wQ" } },
      { kind: "mate", size: B5, pieces: { a5: "bK", b3: "wK", d1: "wR" } },
      { kind: "mate", size: B5, pieces: { e4: "bK", c4: "wK", a1: "wR", b2: "wR" } },
      { kind: "mate", size: B5, pieces: { a5: "bK", c4: "wK", c1: "wQ" } },
    ],
    teaser: "[dramatic] Next: the Battle of Lanka! The whole army!",
  },
  {
    id: 114, title: "The Battle of Lanka", costars: ["Ram", "Hanuman", "Durga"], piece: null,
    power: { name: "Chess Champion", desc: "You played a real chess battle against Ravan!" },
    story: [
      { t: "[dramatic] This is it, commander! The big chess battle for Lanka! Lord Ram against Ravan!", s: L({ cast: ["ram", "hanuman", "ravan"] }) },
      { t: "[excited] Your whole army is ready: rooks, knights, the queen, the pawns, and your king!", s: C({ cast: ["ram", "hanuman"] }) },
      { t: "[whispers] Remember: protect your king, capture the big pieces, and look for checkmate!", s: Fo({ cast: ["durga", "lion"] }) },
    ],
    learn: [
      { t: "[warmly] Two warm-up traps first. Then the big battle on a bigger board!", demo: { size: [6, 6], pieces: { a1: "wR", b1: "wN", c1: "wQ", d1: "wK", e1: "wN", f1: "wR", a2: "wP", b2: "wP", c2: "wP", d2: "wP", e2: "wP", f2: "wP", a6: "bR", b6: "bN", c6: "bQ", d6: "bK", e6: "bN", f6: "bR", a5: "bP", b5: "bP", c5: "bP", d5: "bP", e5: "bP", f5: "bP" } } },
    ],
    talk: "Sit with Medhu for the battle. Ask before each move: \"Is your king safe? Can you capture something big?\"",
    puzzles: [
      { kind: "mate", size: B5, pieces: { e5: "bK", e3: "wK", b1: "wR" } },
      { kind: "mate", size: B5, pieces: { a1: "wQ", c3: "wK", c5: "bK" } },
      { kind: "battle", size: [6, 6], pieces: { a1: "wR", b1: "wN", c1: "wQ", d1: "wK", e1: "wN", f1: "wR", a2: "wP", b2: "wP", c2: "wP", d2: "wP", e2: "wP", f2: "wP", a6: "bR", b6: "bN", c6: "bQ", d6: "bK", e6: "bN", f6: "bR", a5: "bP", b5: "bP", c5: "bP", d5: "bP", e5: "bP", f5: "bP" }, bot: 1 },
    ],
    teaser: "[excited] You are a chess champion! Next: the full 8 by 8 board.",
  },
];

export const chapterById = (id: number) => CHESS.find((c) => c.id === id);
export const CHESS_FIRST = CHESS[0].id;
