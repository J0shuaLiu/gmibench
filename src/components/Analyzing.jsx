import { useEffect, useRef, useState } from 'react'

// Scripted progress timeline. The long flat stretch at 90% is the whole joke —
// don't "fix" it.
const TIMELINE = [
  { t: 0, p: 0, line: 'initialising benchmark…' },
  { t: 620, p: 31, line: 'parsing keystroke telemetry…' },
  { t: 1240, p: 52, line: 'normalising against 4,182 engineers…' },
  { t: 1900, p: 74, line: 'weighting your Big-O intuition…' },
  { t: 2500, p: 90, line: 'consulting the hiring committee…' },
  { t: 4500, p: 90, line: 'consulting the hiring committee…' },
  { t: 5150, p: 100, line: 'verdict locked.' },
]

const DURATION = TIMELINE[TIMELINE.length - 1].t

function at(elapsed) {
  for (let i = 1; i < TIMELINE.length; i++) {
    const a = TIMELINE[i - 1]
    const b = TIMELINE[i]
    if (elapsed <= b.t) {
      const span = b.t - a.t
      const f = span === 0 ? 1 : (elapsed - a.t) / span
      return { pct: a.p + f * (b.p - a.p), line: a.line }
    }
  }
  return { pct: 100, line: TIMELINE[TIMELINE.length - 1].line }
}

export default function Analyzing({ onDone }) {
  const [state, setState] = useState({ pct: 0, line: TIMELINE[0].line })
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = () => {
      const elapsed = performance.now() - start
      setState(at(elapsed))
      if (elapsed >= DURATION) {
        setTimeout(() => onDoneRef.current?.(), 420)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const stalled = state.pct >= 89.9 && state.pct < 100

  return (
    <div className="analyzing">
      <div className="analyzing-label">ANALYZING</div>
      <div className="analyzing-track">
        <div className="analyzing-fill" style={{ width: `${state.pct}%` }} />
      </div>
      <div className="analyzing-row">
        <span className={`analyzing-line ${stalled ? 'is-stalled' : ''}`}>{state.line}</span>
        <span className="analyzing-pct">{Math.floor(state.pct)}%</span>
      </div>
    </div>
  )
}
