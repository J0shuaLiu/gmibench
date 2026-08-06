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
  // One entry per round: sequence length + playback speed. Length 10 on a
  // 9-tile grid is not meant to be beaten — partial credit measures how far.
  //
  // Playback holds near its opening pace instead of accelerating. Speeding up
  // as the sequences grow made the two difficulties compound: round 4 asked for
  // 2.5x the items at 1.7x the speed, so it measured how fast you can watch
  // rather than how much you can hold. Length carries the ramp now.
  rounds: [
    { length: 4, onMs: 560, offMs: 180 },
    { length: 6, onMs: 540, offMs: 175 },
    { length: 8, onMs: 520, offMs: 170 },
    { length: 10, onMs: 500, offMs: 165 },
  ],
  max: 200,
  get totalSymbols() {
    return this.rounds.reduce((n, r) => n + r.length, 0)
  },
}

export const DIGITS = {
  // digits flashed one at a time, then typed back in reverse
  trials: [
    { length: 4, onMs: 700, offMs: 220 },
    { length: 5, onMs: 650, offMs: 200 },
    { length: 6, onMs: 600, offMs: 180 },
    { length: 7, onMs: 550, offMs: 160 },
  ],
  inputSeconds: 14,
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
    rules: ['4 rounds, 4 → 10', 'keys 1-9 or click', 'it gets longer', 'partial credit, be brave'],
    max: MEMORY.max,
    icon: '\u{1F9E0}',
  },
  {
    key: 'digits',
    n: 3,
    name: 'REVERSE RECALL',
    blurb: 'Digits, one at a time. Type them back BACKWARDS.',
    rules: ['4 trials, 4 → 7 digits', 'backwards. we mean it.', 'submits when full'],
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
