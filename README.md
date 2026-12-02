# Medhu's Quest

Adaptive maths quests for Medhansh (age 4), with Mooshak, Hindu gods and superheroes.
Design doc: https://claude.ai/artifact/8QiaY7xwdvWZMTAWYK7qaQ

## Stack
- Next.js 15 (App Router), React 19, TypeScript
- Netlify (hosting + functions)
- Netlify Database (Postgres), migrations in `netlify/database/migrations/`

## Structure
- `content/skills.ts` - 31-skill map, check items, number words (English + Hindi)
- `content/quests.ts` - story arcs, hero cards, Arc 1 quests (14)
- `lib/engine.ts` - mastery rule + daily recommendation (adaptation rules)
- `app/` - kid side (`/`, `/quest/[day]`, `/cards`) and admin (`/admin`, PIN)
- `app/api/` - state, quest completion, admin data/actions

## Environment variables (Netlify)
- `ADMIN_PIN` - PIN for /admin
- `ADMIN_SECRET` - random string used to sign the admin cookie

## Local development
```
npm install
npm run db:dev          # starts a local Postgres on :54329 with migrations applied
NETLIFY_DB_URL=postgres://postgres@localhost:54329/postgres ADMIN_PIN=1234 npm run dev
```

## Adding Arc 2
Add quests 15-28 to `content/quests.ts`. Game types available: count, flash (scatter/dice/frame5), giveN, conserve, compare, pattern, shapes, mixed, check.

## Chess track (Chess Quest)
- `/chess` map and `/chess/[id]` chapters (ids 101-114), saved in the same tables as maths quests (`quest_day` 101+), so stars, the 70% replay rule and `?papa=1` work the same way.
- `content/chess.ts` - 14 chapters: one piece at a time on small boards, then check, checkmate and a 6x6 Battle of Lanka.
  Standard chess pieces and names. The story gives context: Ravan challenges Lord Ram to a chess battle for Lanka; Medhu is Lord Ram's commander (white), and the gods teach a piece each (Ram: rook and king, Ganesha: bishop, Durga: queen, Hanuman: knight and pawns).
- `lib/chess.ts` - move rules, check/checkmate and the gentle bot. `components/chess/` - board, pieces, mini-games, player.
- Check every puzzle is valid and solvable after editing: `npx tsx scripts/check-chess.ts`
