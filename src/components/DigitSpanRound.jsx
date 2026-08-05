import { useCallback, useEffect, useRef, useState } from 'react'
import { DIGITS } from '../game/config'
import { randInt } from '../game/util'
import { useCountdown } from '../game/useCountdown'
import TimerBar from './TimerBar'

function makeDigits(length) {
  const out = []
  while (out.length < length) {
    const d = randInt(0, 9)
    if (d !== out[out.length - 1]) out.push(d)
  }
  return out
}

/**
 * Reverse digit span. Digits flash one at a time, then you type them back
 * in reverse order. Credit is per-digit, counted from the start of the
 * reversed answer until the first mistake.
 */
export default function DigitSpanRound({ onComplete }) {
  const [trialIndex, setTrialIndex] = useState(0)
  const [digits, setDigits] = useState(() => makeDigits(DIGITS.trials[0].length))
  const [phase, setPhase] = useState('watch') // watch | playback | input | result
  const [shown, setShown] = useState(null)
  const [entry, setEntry] = useState('')
  const [outcome, setOutcome] = useState(null) // { ok, got }
  const inputRef = useRef(null)
  const totalRef = useRef(0)
  const entryRef = useRef('')
  entryRef.current = entry

  const cfg = DIGITS.trials[trialIndex]
  const expected = [...digits].reverse().join('')

  useEffect(() => {
    if (phase !== 'watch') return
    const t = setTimeout(() => setPhase('playback'), 850)
    return () => clearTimeout(t)
  }, [phase, trialIndex])

  // flash the digits
  useEffect(() => {
    if (phase !== 'playback') return
    const timers = []
    let t = 200
    digits.forEach((d) => {
      timers.push(setTimeout(() => setShown(d), t))
      t += cfg.onMs
      timers.push(setTimeout(() => setShown(null), t))
      t += cfg.offMs
    })
    timers.push(
      setTimeout(() => {
        setPhase('input')
        setEntry('')
      }, t + 120),
    )
    return () => timers.forEach(clearTimeout)
  }, [phase, trialIndex, digits, cfg])

  useEffect(() => {
    if (phase === 'input') inputRef.current?.focus()
  }, [phase])

  const grade = useCallback(
    (typed) => {
      let got = 0
      while (got < typed.length && typed[got] === expected[got]) got++
      totalRef.current += got
      setOutcome({ ok: got === expected.length, got })
      setPhase('result')
    },
    [expected],
  )

  const { frac, secondsLeft } = useCountdown(DIGITS.inputSeconds * 1000, {
    runKey: trialIndex,
    active: phase === 'input',
    onExpire: () => grade(entryRef.current),
  })

  // next trial (or finish) after the result beat
  useEffect(() => {
    if (phase !== 'result') return
    const t = setTimeout(() => {
      if (trialIndex + 1 >= DIGITS.trials.length) {
        onComplete({ digitsCorrect: totalRef.current })
      } else {
        const next = trialIndex + 1
        setTrialIndex(next)
        setDigits(makeDigits(DIGITS.trials[next].length))
        setOutcome(null)
        setEntry('')
        setPhase('watch')
      }
    }, 1500)
    return () => clearTimeout(t)
  }, [phase, trialIndex, onComplete])

  const handleChange = (e) => {
    if (phase !== 'input') return
    const raw = e.target.value.replace(/[^0-9]/g, '').slice(0, digits.length)
    setEntry(raw)
    if (raw.length === digits.length) grade(raw)
  }

  const status = {
    watch: 'memorise',
    playback: 'memorise',
    input: 'type them BACKWARDS',
    result: outcome?.ok ? 'perfect' : `${outcome?.got ?? 0} of ${digits.length}`,
  }[phase]

  const slots = Array.from({ length: digits.length }, (_, i) => entry[i] ?? '')

  return (
    <div className="digits" onClick={() => phase === 'input' && inputRef.current?.focus()}>
      <div className="question-head">
        <div className="pips">
          {DIGITS.trials.map((_, i) => (
            <span
              key={i}
              className={`pip ${i < trialIndex ? 'is-done' : i === trialIndex ? 'is-live' : ''}`}
            />
          ))}
        </div>
        <div className="question-meta">
          <span className="tag">reverse recall</span>
          <span className="tag tag-dim">{cfg.length} digits</span>
          <span className="tag tag-dim">
            trial {trialIndex + 1}/{DIGITS.trials.length}
          </span>
        </div>
      </div>

      <TimerBar
        frac={phase === 'input' ? frac : 1}
        seconds={phase === 'input' ? secondsLeft : null}
        muted={phase !== 'input'}
      />

      <div
        className={`digits-status ${phase === 'input' ? 'is-live' : ''} ${
          phase === 'result' ? (outcome?.ok ? 'is-good' : 'is-bad') : ''
        }`}
      >
        {status}
      </div>

      <div className="digits-stage">
        {phase === 'watch' || phase === 'playback' ? (
          <span key={`${trialIndex}-${shown}`} className="digits-flash">
            {shown ?? ''}
          </span>
        ) : (
          <div className="digits-slots">
            {slots.map((d, i) => {
              // once graded, show which positions actually matched
              const graded = phase === 'result' && d !== ''
              const cls = graded ? (d === expected[i] ? 'is-right' : 'is-wrong') : d ? 'is-filled' : ''
              return (
                <span key={i} className={`digit-slot ${cls}`}>
                  {d || ''}
                </span>
              )
            })}
          </div>
        )}
      </div>

      {phase === 'result' && !outcome?.ok && (
        <div className="digits-answer">
          answer was <strong>{expected}</strong>
        </div>
      )}

      <input
        ref={inputRef}
        className="digits-input"
        value={entry}
        onChange={handleChange}
        inputMode="numeric"
        autoComplete="off"
        aria-label="reversed digits"
        disabled={phase !== 'input'}
      />

      <p className="hint">last digit first</p>
    </div>
  )
}
