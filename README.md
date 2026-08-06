# gmi bench

A satirical five-minute benchmark that decides whether you're gonna make it.
Four timed rounds, one GMI Score (0–1000), one career prophecy.

Single-page React app. No backend, no signup, no accounts. Best score lives in
`localStorage`; the percentile distribution is hardcoded and made up, which is
in the spirit of the site.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/
```

Deploys as-is to Vercel/Netlify/any static host — Vite's defaults are all it needs.

## The rounds

| # | Round | Time | Points | What it measures |
|---|-------|------|--------|------------------|
| 1 | Mental math | 60s | 200 | Zetamac-style arithmetic, auto-advancing |
| 2 | Working memory | ~60s | 200 | Simon on a 3×3 grid, 4 rounds of 4 → 10, speeding up |
| 3 | Digit span | ~60s | 200 | Digits flashed one at a time, typed back in order, 6 → 9 |
| 4 | Logic & patterns | ~2m | 400 | Sequences, grids, deduction, probability, spatial |

Rounds 1–3 give partial credit. Round 4 is speed-weighted: a correct answer is
worth `35 + up to 15` depending on how much of the timer was left.

Rounds 2 and 3 end as soon as you break the sequence, and you keep the run you
got — nobody is made to sit and watch a timer expire. `↵` banks a partial answer
if you know you've lost the tail.

Everything is keyboard-first — `↵` to advance, `1–4` to answer, `1–9` for the
memory grid, digits for the span round.

## Where to edit things

| What | File |
|------|------|
| Round timings, lengths, point split | `src/game/config.js` |
| Logic/pattern question pool | `src/data/logicQuestions.js` |
| Verdict tiers + roast lines | `src/data/verdicts.js` |
| Fake percentile curve | `src/data/percentiles.js` |
| Score math | `src/game/scoring.js` |
| Wordle-style share block | `src/game/share.js` |

`config.js` is the load-bearing one: the four section maxes must sum to 1000.
`TIERS` in `verdicts.js` must stay contiguous across 0–1000.

Adding a question means appending to `LOGIC_QUESTIONS` — four options, `answer`
as an index, and an `explain` line. Option order is shuffled per run, so don't
worry about where you put the right answer.

## Dev shortcuts

Both are stripped from production builds.

```
?score=744        jump straight to the reveal at a given score
?section=digits   start a run at a given section (zetamac|memory|digits|logic)
```

## Not built yet

Real leaderboard, daily challenge mode, real percentiles. v1 is deliberately
backend-free.
