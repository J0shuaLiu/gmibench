const KEY = 'gmibench.v1'

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

function write(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* private mode, whatever */
  }
}

export const getStats = () => ({ best: null, runs: 0, ...read() })

/** Records a run and returns { best, runs, isNewBest }. */
export function recordRun(score) {
  const stats = getStats()
  const isNewBest = stats.best == null || score > stats.best
  const next = { best: isNewBest ? score : stats.best, runs: stats.runs + 1 }
  write(next)
  return { ...next, isNewBest }
}
