// A completely fabricated score distribution. v1 has no backend and no shame.
// Anchor points are [score, percentile]; everything between is linear.
const ANCHORS = [
  [0, 0.4],
  [80, 2],
  [160, 5],
  [240, 11],
  [320, 21],
  [400, 33],
  [480, 46],
  [560, 59],
  [640, 71],
  [720, 81],
  [800, 89],
  [860, 94],
  [910, 97],
  [950, 98.8],
  [980, 99.6],
  [1000, 99.9],
]

export function percentileFor(score) {
  const s = Math.max(0, Math.min(1000, score))
  for (let i = 1; i < ANCHORS.length; i++) {
    const [x1, y1] = ANCHORS[i - 1]
    const [x2, y2] = ANCHORS[i]
    if (s <= x2) {
      const t = (s - x1) / (x2 - x1)
      return y1 + t * (y2 - y1)
    }
  }
  return 99.9
}

function ordinal(n) {
  const tens = n % 100
  if (tens >= 11 && tens <= 13) return `${n}th`
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`
}

export function formatPercentile(p) {
  if (p >= 99) return `top ${(100 - p).toFixed(1)}%`
  return `${ordinal(Math.round(p))} percentile`
}

// "you beat N% of engineers" flavour text for the reveal.
// Capped at 99 so this never reads "you beat 100%" directly under "top 0.2%".
export function beatsLine(p) {
  const beaten = Math.min(99, Math.round(p))
  if (beaten <= 5) return `you beat ${beaten}% of people who took this. some of them were asleep.`
  if (beaten <= 25) return `you beat ${beaten}% of people who took this.`
  if (beaten <= 60) return `you beat ${beaten}% of people who took this. dead centre of the bell curve.`
  if (beaten <= 90) return `you beat ${beaten}% of people who took this.`
  return `you beat ${beaten}% of people who took this. the rest are lying about their scores.`
}
