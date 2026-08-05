import { useEffect, useRef, useState } from 'react'
import { ZETAMAC } from '../game/config'
import { nextProblem } from '../game/arithmetic'
import { useCountdown } from '../game/useCountdown'
import TimerBar from './TimerBar'

export default function ZetamacRound({ onComplete }) {
  const [problem, setProblem] = useState(() => nextProblem(null))
  const [value, setValue] = useState('')
  const [correct, setCorrect] = useState(0)
  const [flash, setFlash] = useState(0)
  const [done, setDone] = useState(false)
  const inputRef = useRef(null)
  const correctRef = useRef(0)

  const { frac, secondsLeft } = useCountdown(ZETAMAC.seconds * 1000, {
    active: !done,
    onExpire: () => {
      setDone(true)
      onComplete({ correct: correctRef.current })
    },
  })

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleChange = (e) => {
    if (done) return
    const raw = e.target.value.replace(/[^0-9]/g, '').slice(0, 6)
    if (raw !== '' && Number(raw) === problem.answer) {
      correctRef.current += 1
      setCorrect(correctRef.current)
      setFlash((f) => f + 1)
      setProblem((p) => nextProblem(p.text))
      setValue('')
      return
    }
    setValue(raw)
  }

  return (
    <div className="zetamac" onClick={() => inputRef.current?.focus()}>
      <div className="question-head">
        <div className="question-meta">
          <span className="tag">mental math</span>
          <span className="tag tag-dim">auto-advance</span>
        </div>
        <div className="zetamac-count">
          <span className="zetamac-count-n">{correct}</span>
          <span className="zetamac-count-l">solved</span>
        </div>
      </div>

      <TimerBar frac={frac} seconds={secondsLeft} />

      <div key={flash} className="zetamac-problem">
        {problem.text}
      </div>

      <input
        ref={inputRef}
        className="zetamac-input"
        value={value}
        onChange={handleChange}
        inputMode="numeric"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="answer"
        placeholder="…"
      />

      <p className="hint">type the answer — it advances on its own</p>
    </div>
  )
}
