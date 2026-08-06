import { useCallback, useState } from 'react'
import { SECTIONS, LOGIC } from './game/config'
import { LOGIC_QUESTIONS } from './data/logicQuestions'
import { sample, shuffleOptions } from './game/util'
import { scoreRun } from './game/scoring'

import Landing from './components/Landing'
import SectionIntro from './components/SectionIntro'
import ZetamacRound from './components/ZetamacRound'
import MemoryRound from './components/MemoryRound'
import DigitSpanRound from './components/DigitSpanRound'
import ChoiceRound from './components/ChoiceRound'
import ScoreReveal from './components/ScoreReveal'

function buildRun() {
  return {
    logic: sample(LOGIC_QUESTIONS, LOGIC.count).map(shuffleOptions),
  }
}

// Dev-only: ?score=744 jumps straight to the reveal so verdict copy and the
// count-up can be tuned without playing a full run. Stripped from prod builds.
function devReveal() {
  if (!import.meta.env.DEV) return null
  const raw = new URLSearchParams(window.location.search).get('score')
  if (raw == null) return null
  const target = Math.max(0, Math.min(1000, Number(raw) || 0))
  const f = target / 1000
  const sections = Object.fromEntries(
    SECTIONS.map((s) => [
      s.key,
      { points: Math.round(s.max * f), max: s.max, detail: `${Math.round(f * 100)}% of section` },
    ]),
  )
  const total = Object.values(sections).reduce((n, s) => n + s.points, 0)
  return { sections, total }
}

// Dev-only: ?section=digits starts mid-run so a single round can be iterated on.
function devSection() {
  if (!import.meta.env.DEV) return 0
  const key = new URLSearchParams(window.location.search).get('section')
  return Math.max(0, SECTIONS.findIndex((s) => s.key === key))
}

export default function App() {
  const dev = devReveal()
  const [phase, setPhase] = useState(dev ? 'reveal' : 'landing') // landing | intro | play | reveal
  const [sectionIndex, setSectionIndex] = useState(devSection)
  const [deck, setDeck] = useState(null)
  const [results, setResults] = useState({})
  const [scored, setScored] = useState(dev)

  const start = useCallback(() => {
    setDeck(buildRun())
    setResults({})
    setScored(null)
    setSectionIndex(devSection())
    setPhase('intro')
  }, [])

  const section = SECTIONS[sectionIndex]

  const completeSection = useCallback(
    (result) => {
      const next = { ...results, [section.key]: result }
      setResults(next)
      if (sectionIndex + 1 >= SECTIONS.length) {
        setScored(scoreRun(next))
        setPhase('reveal')
      } else {
        setSectionIndex(sectionIndex + 1)
        setPhase('intro')
      }
    },
    [results, section, sectionIndex],
  )

  const inRun = phase === 'intro' || phase === 'play'

  // The brand is the only way out of a run, so it can't be a one-click trap.
  const quit = useCallback(() => {
    if (inRun && !window.confirm('Abandon this run? Your score so far is gone.')) return
    setPhase('landing')
  }, [inRun])

  return (
    <div className="app">
      <header className="topbar">
        <span className="topbar-brand" onClick={quit} title={inRun ? 'abandon run' : 'home'}>
          gmi<span className="dim">.</span>bench
        </span>
        {inRun && (
          <span className="topbar-progress">
            {SECTIONS.map((s, i) => (
              <span
                key={s.key}
                className={`seg ${i < sectionIndex ? 'is-done' : i === sectionIndex ? 'is-live' : ''}`}
                title={s.name}
              />
            ))}
          </span>
        )}
      </header>

      <main className="stage">
        {phase === 'landing' && <Landing onStart={start} />}

        {phase === 'intro' && <SectionIntro section={section} onStart={() => setPhase('play')} />}

        {phase === 'play' && section.key === 'zetamac' && <ZetamacRound onComplete={completeSection} />}

        {phase === 'play' && section.key === 'memory' && <MemoryRound onComplete={completeSection} />}

        {phase === 'play' && section.key === 'digits' && <DigitSpanRound onComplete={completeSection} />}

        {phase === 'play' && section.key === 'logic' && (
          <ChoiceRound
            questions={deck.logic}
            seconds={LOGIC.seconds}
            section="logic & patterns"
            onComplete={completeSection}
          />
        )}

        {phase === 'reveal' && scored && <ScoreReveal run={scored} onRestart={start} />}
      </main>
    </div>
  )
}
