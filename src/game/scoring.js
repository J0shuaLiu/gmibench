import { ZETAMAC, MEMORY, DIGITS, LOGIC, TOTAL } from './config.js'
import { clamp } from './util.js'

// Speed bonus curve. `frac` is the fraction of the timer left when they answered.
// Slightly convex so a merely-quick answer still feels rewarded.
const speedCurve = (frac) => Math.pow(clamp(frac, 0, 1), 0.75)

export function scoreZetamac(result) {
  const correct = result?.correct ?? 0
  return {
    points: Math.round(clamp(correct / ZETAMAC.target, 0, 1) * ZETAMAC.max),
    max: ZETAMAC.max,
    detail: `${correct} correct`,
  }
}

export function scoreMemory(result) {
  const symbols = result?.symbolsCorrect ?? 0
  return {
    points: Math.round(clamp(symbols / MEMORY.totalSymbols, 0, 1) * MEMORY.max),
    max: MEMORY.max,
    detail: `${symbols}/${MEMORY.totalSymbols} recalled`,
  }
}

export function scoreDigits(result) {
  const digits = result?.digitsCorrect ?? 0
  return {
    points: Math.round(clamp(digits / DIGITS.totalDigits, 0, 1) * DIGITS.max),
    max: DIGITS.max,
    detail: `${digits}/${DIGITS.totalDigits} in order`,
  }
}

export function scoreLogic(result) {
  const answers = result?.answers ?? []
  let points = 0
  let correct = 0
  for (const a of answers) {
    if (!a.correct) continue
    correct++
    points += LOGIC.correctPoints + LOGIC.speedPoints * speedCurve(a.timeLeftFrac)
  }
  return {
    points: Math.round(clamp(points, 0, LOGIC.max)),
    max: LOGIC.max,
    detail: `${correct}/${LOGIC.count} correct`,
  }
}

export function scoreRun(results) {
  const sections = {
    zetamac: scoreZetamac(results.zetamac),
    memory: scoreMemory(results.memory),
    digits: scoreDigits(results.digits),
    logic: scoreLogic(results.logic),
  }
  const total = clamp(
    Object.values(sections).reduce((n, s) => n + s.points, 0),
    0,
    TOTAL,
  )
  return { sections, total }
}
