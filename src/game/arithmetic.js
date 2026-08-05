import { randInt } from './util.js'

// Zetamac-style generator. Subtraction and division are derived from their
// inverses so answers are always positive whole numbers.
const OPS = [
  { kind: 'add', weight: 3 },
  { kind: 'sub', weight: 3 },
  { kind: 'mul', weight: 2 },
  { kind: 'div', weight: 2 },
]

const TOTAL_WEIGHT = OPS.reduce((n, o) => n + o.weight, 0)

function pickOp() {
  let r = randInt(1, TOTAL_WEIGHT)
  for (const o of OPS) {
    r -= o.weight
    if (r <= 0) return o.kind
  }
  return 'add'
}

export function nextProblem(prevText) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const p = build(pickOp())
    if (p.text !== prevText) return p
  }
  return build('add')
}

function build(kind) {
  if (kind === 'add') {
    const a = randInt(2, 100)
    const b = randInt(2, 100)
    return { text: `${a} + ${b}`, answer: a + b }
  }
  if (kind === 'sub') {
    const a = randInt(2, 100)
    const b = randInt(2, 100)
    return { text: `${a + b} − ${a}`, answer: b }
  }
  if (kind === 'mul') {
    const a = randInt(2, 12)
    const b = randInt(2, 100)
    return { text: `${a} × ${b}`, answer: a * b }
  }
  const a = randInt(2, 12)
  const b = randInt(2, 100)
  return { text: `${a * b} ÷ ${a}`, answer: b }
}
