// A chapter is passed when at least 70% of its questions were right first time.
// Below that, the chapter stays open to replay and the next one stays locked.
export const PASS = 0.7;

export function accuracy(summary: unknown): number | null {
  const s = summary as { tries?: number; correct?: number; scored?: boolean } | null;
  // Helper Test, or games played before v1.20 (no "scored" flag): no score, counts as passed,
  // so chapters Medhu already finished don't suddenly lock again.
  if (!s || !s.tries || !s.scored) return null;
  return (s.correct ?? 0) / s.tries;
}
