import { useEffect } from 'react'
import { SECTIONS } from '../game/config'

export default function SectionIntro({ section, onStart }) {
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

  return (
    <div className="screen screen-center intro">
      <div className="intro-counter">
        SECTION {section.n} <span>/ {SECTIONS.length}</span>
      </div>
      <div className="intro-icon">{section.icon}</div>
      <h2 className="intro-name">{section.name}</h2>
      <p className="intro-blurb">{section.blurb}</p>

      <ul className="intro-rules">
        {section.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>

      <div className="intro-worth">worth {section.max} points</div>

      <button className="btn btn-primary btn-big" onClick={onStart}>
        start <kbd>↵</kbd>
      </button>
    </div>
  )
}
