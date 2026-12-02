import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// Called by the kid side when a quest ends (maths quests 1-60, chess chapters 101-199). Stars: 3 for finishing, +1 Mooshak fixed, +1 tried again after a miss.
export async function POST(req: Request) {
  const body = await req.json();
  const day = Number(body.day);
  if (!Number.isInteger(day) || day < 1 || (day > 60 && (day < 101 || day > 199))) return Response.json({ error: "bad day" }, { status: 400 });
  const awards: { amount: number; reason: string }[] = [{ amount: 3, reason: `Finished quest ${day}` }];
  if (body.mooshakFixed) awards.push({ amount: 1, reason: `Fixed Mooshak's mistake (quest ${day})` });
  if (body.triedAgain) awards.push({ amount: 1, reason: `Tried again after a miss (quest ${day})` });
  const stars = awards.reduce((a, b) => a + b.amount, 0);
  const sql = db().sql;
  await sql`INSERT INTO quest_completions (quest_day, stars, summary) VALUES (${day}, ${stars}, ${JSON.stringify(body.summary ?? {})})`;
  for (const a of awards) {
    await sql`INSERT INTO rewards (kind, amount, reason, quest_day) VALUES ('star', ${a.amount}, ${a.reason}, ${day})`;
  }
  // The Big Test also goes into Checks, scored on the same 12 Helper Test items as the baseline.
  if (Array.isArray(body.test)) {
    const scores = Array.from({ length: 12 }, (_, i) => {
      const hits = (body.test as { check?: number; score: number }[]).filter((x) => x.check === i + 1);
      return hits.length ? Math.max(0, Math.min(2, Math.min(...hits.map((h) => Number(h.score) || 0)))) : 0;
    });
    const total = scores.reduce((a, c) => a + c, 0);
    await sql`INSERT INTO checks (label, scores, total) VALUES (${`After Arc ${day >= 37 ? 3 : 2} (app test)`}, ${JSON.stringify(scores)}, ${total})`;
  }
  const [t] = await sql<{ total: number }>`SELECT COALESCE(SUM(amount),0)::int AS total FROM rewards WHERE kind = 'star'`;
  return Response.json({ stars, total: t.total, awards });
}
