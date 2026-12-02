// Every line the app speaks. The TTS endpoint only voices lines in this list,
// so the ElevenLabs key can't be used to generate arbitrary audio.
import { QUESTS } from "@/content/quests";
import { CHESS, CP, promptFor } from "@/content/chess";
import { ENGLISH, HINDI_DEV } from "@/content/skills";

export type Voice = "narrator" | "mooshak";

export const P = {
  number: (n: number) => (n >= 0 && n <= 20 ? `${ENGLISH[n]}... ${HINDI_DEV[n]}` : String(n)),
  giveN: (n: number) => `[cheerfully] I want ${n} modaks, please!`,
  tooMany: "[laughs] Oops, too many! Take some back.",
  notEnough: "[curious] Too few! Add more.",
  exactly: (n: number) => `[excited] Exactly ${n}! Shabaash!`,
  tapToCount: "[cheerfully] Tap each one to count it!",
  howManyModaks: "[curious] So... how many modaks?",
  howManySaw: "[curious] How many did you see?",
  whichMore: "[curious] Which plate has more?",
  whichLess: "[curious] Which plate has less?",
  findPlate: (n: number) => `[cheerfully] Find the plate with ${n}!`,
  popN: (n: number) => `[cheerfully] Pop exactly ${n} balloons!`,
  popCount: "[cheerfully] Pop all the balloons, and count them!",
  howManyPopped: "[curious] How many did you pop?",
  feedN: (n: number) => `[excited] Mooshak is hungry! Feed him ${n} modaks!`,
  tooFull: "[laughs] Oh no, too many! Mooshak is too full!",
  stillHungry: "[curious] Mooshak is still hungry! Give him more.",
  yum: "[laughs] Yum yum! Thank you!",
  memoryStart: "[cheerfully] Find the pairs! Match the dots to the number.",
  countAgain: "[warmly] Hmm, count them again!",
  whatNext: "[curious] What comes next?",
  colorWell: (c: string) => `[excited] ${c}! Well done!`,
  findShapes: (s: string) => `[cheerfully] Find all the ${s}s!`,
  foundAll: "[excited] You found them all!",
  shakeWeb: "[dramatic] Whoooosh! The wind blows! [curious] How many modaks now?",
  mooshakClaim: (n: number) => `[proudly] I count ${n} modaks!`,
  mooshakClaimG: (n: number) => `[proudly] I count ${n}!`,
  mooshakHmm: "[curious] Hmm, are you sure? Count again!",
  mooshakThanks: "[laughs] Thank you, Medhu! You fixed my mistake!",
  easyOne: "[cheerfully] Last one!",
  questDone: "[excited] You did it! Shabaash, Medhu!",
  phoneDown: "[excited] Phone down! Play with Papa now.",
  learnIntro: "[whispers] Let's learn the secret trick!",
  newPower: (name: string) => `[excited] You did it! New power: ${name}!`,
  // Arc 2
  howMany: "[curious] So... how many?",
  sendN: (n: number) => `[cheerfully] Lord Ram needs ${n}. Send exactly ${n}!`,
  oneMoreQ: "[curious] One jump more. Where will Lord Hanuman land?",
  oneLessQ: "[curious] One jump back. Where will he land?",
  hopN: (n: number) => `[cheerfully] Hop ${n} more! Count as you hop.`,
  thereAre: (n: number, item: string) => `[cheerfully] There are ${n} ${NOUNS[item]?.[n === 1 ? 0 : 1] ?? item}.`,
  howManyHiding: "[curious] Some hide behind the shield! How many are hiding?",
  moreCome: "[excited] More are coming! How many now?",
  someGo: "[gasps] Some go away! How many are left?",
  biggerWins: "[dramatic] The bigger number wins the battle! Tap the bigger one.",
  smallToBig: "[cheerfully] Tap from smallest to biggest!",
  whichMoreG: "[curious] Which group has more?",
  level1: "[excited] Level one! Let's go!",
  level2: "[excited] Level two! Ready?",
  bossLevel: "[dramatic] Boss round! Use all your powers!",
  judgeQ: "[curious] Is that right, or wrong? Check!",
  gapQ: "[curious] One number ran away! Which one is missing?",
  placeQ: (n: number) => `[cheerfully] Where does ${n} go? Help the lion run there!`,
  cornersQ: "[cheerfully] Tap every corner, then tell me how many!",
  whereQ: (w: string) => `[cheerfully] Find the lion ${w} the table!`,
  sortQ: (r: string) => `[cheerfully] Tap all the ${r === "lotus" ? "lotuses" : r === "diya" ? "diyas" : r + " ones"}!`,
  needQ: (n: number) => `[curious] We need ${n}. How many more?`,
  whichLessG: "[curious] Which group has less?",
};

const NOUNS: Record<string, [string, string]> = {
  modak: ["modak", "modaks"], diya: ["diya", "diyas"], star: ["star", "stars"], laddoo: ["laddoo", "laddoos"],
  vanara: ["monkey", "monkeys"], stone: ["stone", "stones"], arrow: ["arrow", "arrows"], lotus: ["lotus", "lotuses"],
};

const COLORS = ["red", "blue", "yellow", "green"];
const SHAPES = ["circle", "triangle", "square", "rectangle"];

export function allPhrases(): { text: string; voice: Voice }[] {
  const out: { text: string; voice: Voice }[] = [];
  const add = (text: string, voice: Voice = "narrator") => out.push({ text, voice });
  for (const q of QUESTS) {
    add(q.title);
    q.story.forEach((s) => add(s.t));
    q.learn.forEach((l) => add(l.t));
    add(q.teaser);
  }
  for (let n = 0; n <= 20; n++) add(P.number(n));
  for (let n = 1; n <= 12; n++) { add(P.giveN(n)); add(P.exactly(n)); add(P.mooshakClaim(n), "mooshak"); add(P.findPlate(n)); add(P.popN(n)); add(P.feedN(n)); }
  COLORS.forEach((c) => add(P.colorWell(c)));
  SHAPES.forEach((s) => add(P.findShapes(s)));
  [P.popCount, P.howManyPopped, P.tooFull, P.stillHungry, P.yum, P.memoryStart, P.whichLess, P.tooMany, P.notEnough, P.tapToCount, P.howManyModaks, P.howManySaw, P.whichMore, P.countAgain, P.whatNext, P.foundAll, P.shakeWeb, P.easyOne, P.questDone, P.phoneDown].forEach((t) => add(t));
  add(P.learnIntro);
  for (let n = 1; n <= 10; n++) { add(P.sendN(n)); for (const it of Object.keys(NOUNS)) add(P.thereAre(n, it)); }
  for (let n = 1; n <= 5; n++) add(P.hopN(n));
  for (let n = 0; n <= 20; n++) add(P.placeQ(n));
  for (let n = 2; n <= 10; n++) add(P.needQ(n));
  ["on", "under", "next to", "behind", "in front of"].forEach((w) => add(P.whereQ(w)));
  ["lotus", "diya", "pink", "blue", "yellow"].forEach((r) => add(P.sortQ(r)));
  [P.howMany, P.oneMoreQ, P.oneLessQ, P.howManyHiding, P.moreCome, P.someGo, P.biggerWins, P.smallToBig, P.whichMoreG, P.whichLessG, P.judgeQ, P.gapQ, P.cornersQ, P.level1, P.level2, P.bossLevel].forEach((t) => add(t));
  for (const q of QUESTS) add(P.newPower(q.power.name));
  for (let n = 1; n <= 12; n++) add(P.mooshakClaimG(n), "mooshak");
  add(P.mooshakHmm, "mooshak");
  add(P.mooshakThanks, "mooshak");
  // Chess track
  for (const c of CHESS) {
    add(c.title);
    c.story.forEach((s) => add(s.t));
    c.learn.forEach((l) => add(l.t));
    add(c.teaser);
    add(CP.newPower(c.power.name));
    c.puzzles.forEach((p) => add(promptFor(p)));
  }
  Object.values(CP).forEach((v) => { if (typeof v === "string") add(v); });
  return [...new Map(out.map((p) => [`${p.voice}|${p.text}`, p])).values()];
}

let cache: Set<string> | null = null;
export function isAllowed(text: string, voice: Voice) {
  if (!cache) cache = new Set(allPhrases().map((p) => `${p.voice}|${p.text}`));
  return cache.has(`${voice}|${text}`);
}

// Stable short id for a line, used in the audio URL so each line gets its own cached file.
export function phraseId(text: string, voice: Voice) {
  let h = 0x811c9dc5;
  const str = `${voice}|${text}`;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

let byId: Map<string, { text: string; voice: Voice }> | null = null;
export function phraseById(id: string) {
  if (!byId) byId = new Map(allPhrases().map((p) => [phraseId(p.text, p.voice), p]));
  return byId.get(id) ?? null;
}

// Strip ElevenLabs emotion tags like [excited] for anything shown on screen or read by the phone voice.
export const clean = (t: string) => t.replace(/\[[a-z ]+\]\s*/gi, "").trim();
