// Single source of truth for round shape + point allocation.
// The four MAX values must sum to 1000 or the score reveal lies to people.

export const ZETAMAC = {
  seconds: 60,
  // correct answers needed to max the section. a fast dev lands ~20-24.
  target: 28,
  max: 200,
}

export const MEMORY = {
  gridSize: 9,
  // one entry per round: sequence length + playback speed. length 10 on a
  // 9-tile grid is not meant to be beaten — partial credit measures how far.
  rounds: [
    { length: 4, onMs: 560, offMs: 180 },
    { length: 6, onMs: 470, offMs: 150 },
    { length: 8, onMs: 390, offMs: 125 },
    { length: 10, onMs: 320, offMs: 105 },
  ],
  max: 200,
  get totalSymbols() {
    return this.rounds.reduce((n, r) => n + r.length, 0)
  },
}

export const DIGITS = {
  // Digits flashed one at a time, then typed back in the order they appeared.
  // Adult forward span averages ~7, so 6 is a warm-up almost everyone clears
  // and 9 is the wall. Pace stays near the 1 digit/second standard and only
  // tightens slightly — letting it accelerate would stack encoding difficulty
  // on top of span difficulty exactly as the sequences get longest.
  trials: [
    { length: 6, onMs: 700, offMs: 300 },
    { length: 7, onMs: 680, offMs: 280 },
    { length: 8, onMs: 660, offMs: 260 },
    { length: 9, onMs: 640, offMs: 240 },
  ],
  inputSeconds: 16,
  max: 200,
  get totalDigits() {
    return this.trials.reduce((n, t) => n + t.length, 0)
  },
}

export const LOGIC = {
  count: 8,
  seconds: 18,
  correctPoints: 35,
  speedPoints: 15,
  get max() {
    return this.count * (this.correctPoints + this.speedPoints)
  },
}

export const TOTAL = ZETAMAC.max + MEMORY.max + DIGITS.max + LOGIC.max // 1000

export const SECTIONS = [
  {
    key: 'zetamac',
    n: 1,
    name: 'MENTAL MATH',
    blurb: 'Arithmetic, no calculator, no dignity.',
    rules: [`${ZETAMAC.seconds} seconds`, 'auto-advances when correct', 'type the number, that is it'],
    max: ZETAMAC.max,
    icon: '\u{1F9EE}',
  },
  {
    key: 'memory',
    n: 2,
    name: 'WORKING MEMORY',
    blurb: 'Watch the sequence. Repeat the sequence. It gets worse.',
    rules: ['4 rounds, 4 → 10', 'keys 1-9 or click', 'it speeds up', 'partial credit, be brave'],
    max: MEMORY.max,
    icon: '\u{1F9E0}',
  },
  {
    key: 'digits',
    n: 3,
    name: 'DIGIT SPAN',
    blurb: 'Digits, one at a time. Give them all back, in order.',
    rules: [
      `${DIGITS.trials.length} trials, ${DIGITS.trials[0].length} → ${DIGITS.trials.at(-1).length} digits`,
      'same order you saw them',
      'submits when full',
    ],
    max: DIGITS.max,
    icon: '\u{1F501}',
  },
  {
    key: 'logic',
    n: 4,
    name: 'LOGIC & PATTERNS',
    blurb: 'Sequences, deduction, probability. The ones you get wrong confidently.',
    rules: [`${LOGIC.count} questions`, `${LOGIC.seconds}s each`, 'keys 1-4 to answer', 'faster = more points'],
    max: LOGIC.max,
    icon: '\u{1F9E9}',
  },
]

export const SECTION_META = Object.fromEntries(SECTIONS.map((s) => [s.key, s]))
