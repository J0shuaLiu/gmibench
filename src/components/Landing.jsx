import { useEffect, useState } from 'react'
import { SECTIONS } from '../game/config'
import { getStats } from '../game/storage'
import { tierFor } from '../data/verdicts'

export default function Landing({ onStart }) {
  const [stats] = useState(getStats)

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onStart()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStart])

  const best = stats.best != null ? tierFor(stats.best) : null

  return (
    <div className="screen screen-center landing">
      <div className="landing-badge">v1 · unofficial · legally not advice</div>

      <h1 className="landing-title">
        gmi<span className="landing-title-dim">.</span>bench
      </h1>

      <p className="landing-sub">five minutes. four rounds. one number.</p>

      <p className="landing-body">
        Mental math, working memory, reverse recall, logic. No trivia — nothing you can
        cram for. At the end we compute your <strong>GMI Score</strong> and tell you, with
        total confidence and no evidence whatsoever, whether you are gonna make it.
      </p>

      <button className="btn btn-huge" onClick={onStart}>
        Prove it
      </button>
      <div className="landing-enterhint">
        or press <kbd>↵</kbd>
      </div>

      <ol className="landing-rounds">
        {SECTIONS.map((s) => (
          <li key={s.key}>
            <span className="landing-round-icon">{s.icon}</span>
            <span className="landing-round-name">{s.name}</span>
            <span className="landing-round-blurb">{s.blurb}</span>
          </li>
        ))}
      </ol>

      {best && (
        <div className="landing-best">
          personal best <strong>{stats.best}</strong> — {best.name}
        </div>
      )}

      <p className="landing-foot">
        no signup. no backend. no mercy. keyboard strongly recommended.
      </p>
    </div>
  )
}
