export default function TimerBar({ frac, seconds, muted = false }) {
  const danger = !muted && frac <= 0.25
  const warn = !muted && !danger && frac <= 0.5
  const cls = muted ? 'is-muted' : danger ? 'is-danger' : warn ? 'is-warn' : ''
  return (
    <div className="timerbar">
      <div className="timerbar-track">
        <div className={`timerbar-fill ${cls}`} style={{ transform: `scaleX(${frac})` }} />
      </div>
      {/* always rendered — unmounting it shifts everything below by a line */}
      <span className={`timerbar-count ${danger ? 'is-danger' : ''}`}>
        {seconds != null ? `${seconds.toFixed(1)}s` : ' '}
      </span>
    </div>
  )
}
