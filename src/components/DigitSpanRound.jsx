import { useCallback, useEffect, useRef, useState } from 'react'
import { DIGITS } from '../game/config'
import { randInt } from '../game/util'
import { useCountdown } from '../game/useCountdown'
import TimerBar from './TimerBar'

// 4-5-6 is one chunk, not three digits.
const hasRun = (d) =>
  d.some((_, i) => i >= 2 && d[i] - d[i - 1] === d[i - 1] - d[i - 2] && Math.abs(d[i] - d[i - 1]) === 1)

// 2-5-1-2-5-1 is one chunk twice.
const repeatsBlock = (d) => {
  for (let b = 1; b <= d.length / 2; b++) {
    if (d.length % b === 0 && d.every((v, i) => v === d[i % b])) return true
  }
  return false
}

/**
 * Forward recall collapses whenever a sequence happens to be chunkable, which
 * is the one real weakness of testing span in order rather than reversed. Reroll
 * past the obvious freebies so trials stay comparable between players.
 */
function makeDigits(length) {
  let out = []
  for (let attempt = 0; attempt < 40; attempt++) {
    out = []
    while (out.length < length) {
      const d = randInt(0, 9)
      if (d !== out[out.length - 1]) out.push(d)
    }
    if (!hasRun(out) && !repeatsBlock(out)) break
  }
  return out
}

/**
 * Forward digit span. Digits flash one at a time, then you type them back in
 * the order they appeared. Credit is per-digit, counted from the start of the
 * sequence until the first mistake.
 *
 * A trial ends the moment you type a wrong digit — you keep the prefix you
 * got right. Waiting out the timer never earns more than answering does, so
 * there is no reason to make anyone sit through it. The one exception is the
 * very first keystroke, which gets a grace so a single fumble is something you
 * can backspace out of rather than an instant zero.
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
  const expected = digits.join('')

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
    // raw.length > 1 is the grace: a wrong opening keystroke is recoverable
    const wrong = raw.length > 1 && raw[raw.length - 1] !== expected[raw.length - 1]
    if (wrong || raw.length === digits.length) grade(raw)
  }

  // Enter banks whatever you have — for when you know you've lost the tail.
  useEffect(() => {
    if (phase !== 'input') return
    const onKey = (e) => {
      if (e.key !== 'Enter') return
      e.preventDefault()
      grade(entryRef.current)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, grade])

  const status = {
    watch: 'memorise',
    playback: 'memorise',
    input: 'now type them back',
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
          <span className="tag">digit span</span>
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

      <div className="status-row">
        <div
          className={`digits-status ${phase === 'input' ? 'is-live' : ''} ${
            phase === 'result' ? (outcome?.ok ? 'is-good' : 'is-bad') : ''
          }`}
        >
          {status}
        </div>
        <button
          className="btn-quiet"
          onClick={() => grade(entryRef.current)}
          disabled={phase !== 'input'}
        >
          that&rsquo;s all I got
        </button>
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

      {/* always rendered so revealing the answer doesn't shift the hint below it */}
      <div className="digits-answer">
        {phase === 'result' && !outcome?.ok && (
          <>
            answer was <strong>{expected}</strong>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        className="digits-input"
        value={entry}
        onChange={handleChange}
        inputMode="numeric"
        autoComplete="off"
        aria-label="the digits you saw, in order"
        disabled={phase !== 'input'}
      />

      <div className="round-foot">
        <p className="hint hint-keys">
          same order you saw them — <kbd>↵</kbd> banks what you have
        </p>
        <p className="hint hint-touch">same order you saw them</p>
      </div>
    </div>
  )
}
