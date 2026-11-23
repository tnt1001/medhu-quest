import { db } from "@/lib/db";
import { PASS, accuracy } from "@/lib/pass";

export const dynamic = "force-dynamic";

// completed = chapters passed (70%+ first-try), which is what unlocks the next one.
// attempted = played at least once; best = best score per chapter (0-100).
export async function GET() {
  try {
    const sql = db().sql;
    const [stars] = await sql<{ total: number }>`SELECT COALESCE(SUM(amount),0)::int AS total FROM rewards WHERE kind = 'star'`;
    const rows = await sql<{ quest_day: number; summary: unknown }>`SELECT quest_day, summary FROM quest_completions ORDER BY quest_day`;
    const best: Record<number, number> = {};
    const passed = new Set<number>();
    const attempted = new Set<number>();
    for (const r of rows) {
      attempted.add(r.quest_day);
      const sum = typeof r.summary === "string" ? JSON.parse(r.summary) : r.summary;
      const a = accuracy(sum);
      if (sum && (sum as { papaPass?: boolean }).papaPass) passed.add(r.quest_day);
      if (a === null || a >= PASS) passed.add(r.quest_day);
      if (a !== null) best[r.quest_day] = Math.max(best[r.quest_day] ?? 0, Math.round(a * 100));
    }
    return Response.json({ stars: stars.total, completed: [...passed].sort((x, y) => x - y), attempted: [...attempted].sort((x, y) => x - y), best });
  } catch (e) {
    return Response.json({ stars: 0, completed: [], attempted: [], best: {}, offline: true, error: String(e) });
  }
}
