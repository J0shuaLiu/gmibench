export const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1))

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const sample = (arr, n) => shuffle(arr).slice(0, n)

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

// Shuffles a multiple-choice question's options and follows the answer index.
export function shuffleOptions(q) {
  const order = shuffle(q.options.map((_, i) => i))
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    answer: order.indexOf(q.answer),
  }
}

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
export const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5)
