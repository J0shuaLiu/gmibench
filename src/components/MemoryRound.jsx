import { useCallback, useEffect, useRef, useState } from 'react'
import { MEMORY } from '../game/config'
import { randInt } from '../game/util'
import { useCountdown } from '../game/useCountdown'
import TimerBar from './TimerBar'

const INPUT_SECONDS = 12

function makeSequence(length) {
  const seq = []
  while (seq.length < length) {
    const tile = randInt(0, MEMORY.gridSize - 1)
    if (tile !== seq[seq.length - 1]) seq.push(tile)
  }
  return seq
}

export default function MemoryRound({ onComplete }) {
  const [roundIndex, setRoundIndex] = useState(0)
  const [sequence, setSequence] = useState(() => makeSequence(MEMORY.rounds[0].length))
  const [phase, setPhase] = useState('watch') // watch | playback | input | result
  const [lit, setLit] = useState(null)
  const [pos, setPos] = useState(0)
  const [outcome, setOutcome] = useState(null) // { ok, got }
  const [shake, setShake] = useState(0)
  const totalRef = useRef(0)

  const cfg = MEMORY.rounds[roundIndex]

  // lead-in beat before the sequence starts
  useEffect(() => {
    if (phase !== 'watch') return
    const t = setTimeout(() => setPhase('playback'), 900)
    return () => clearTimeout(t)
  }, [phase, roundIndex])

  // flash the sequence
  useEffect(() => {
    if (phase !== 'playback') return
    const timers = []
    let t = 250
    sequence.forEach((tile) => {
      timers.push(setTimeout(() => setLit(tile), t))
      t += cfg.onMs
      timers.push(setTimeout(() => setLit(null), t))
      t += cfg.offMs
    })
    timers.push(
      setTimeout(() => {
        setPos(0)
        setPhase('input')
      }, t + 120),
    )
    return () => timers.forEach(clearTimeout)
  }, [phase, roundIndex, sequence, cfg])

  const endRound = useCallback(
    (ok, got) => {
      totalRef.current += got
      setOutcome({ ok, got })
      setPhase('result')
      setLit(null)
    },
    [],
  )

  const { frac, secondsLeft } = useCountdown(INPUT_SECONDS * 1000, {
    runKey: roundIndex,
    active: phase === 'input',
    onExpire: () => endRound(false, pos),
  })

  // advance to the next round (or finish) after showing the result
  useEffect(() => {
    if (phase !== 'result') return
    const t = setTimeout(() => {
      if (roundIndex + 1 >= MEMORY.rounds.length) {
        onComplete({ symbolsCorrect: totalRef.current })
      } else {
        const next = roundIndex + 1
        setRoundIndex(next)
        setSequence(makeSequence(MEMORY.rounds[next].length))
        setOutcome(null)
        setPos(0)
        setPhase('watch')
      }
    }, 1400)
    return () => clearTimeout(t)
  }, [phase, roundIndex, onComplete])

  const press = useCallback(
    (tile) => {
      if (phase !== 'input') return
      setLit(tile)
      setTimeout(() => setLit((cur) => (cur === tile ? null : cur)), 160)
      if (sequence[pos] === tile) {
        const next = pos + 1
        setPos(next)
        if (next >= sequence.length) endRound(true, next)
      } else {
        setShake((s) => s + 1)
        endRound(false, pos)
      }
    },
    [phase, pos, sequence, endRound],
  )

  useEffect(() => {
    const onKey = (e) => {
      // Enter banks the streak you've got instead of making you wait out the
      // timer. A wrong tile already ends the round, so this is the same deal
      // for someone who simply lost the tail of the sequence.
      if (e.key === 'Enter' && phase === 'input') {
        e.preventDefault()
        endRound(false, pos)
        return
      }
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= MEMORY.gridSize) {
        e.preventDefault()
        press(n - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press, phase, pos, endRound])

  const statusText = {
    watch: 'watch closely',
    playback: 'watch closely',
    input: 'now repeat it',
    result: outcome?.ok ? 'clean' : 'sequence broken',
  }[phase]

  return (
    <div className="memory">
      <div className="question-head">
        <div className="pips">
          {MEMORY.rounds.map((_, i) => (
            <span
              key={i}
              className={`pip ${i < roundIndex ? 'is-done' : i === roundIndex ? 'is-live' : ''}`}
            />
          ))}
        </div>
        <div className="question-meta">
          <span className="tag">working memory</span>
          <span className="tag tag-dim">length {cfg.length}</span>
          <span className="tag tag-dim">round {roundIndex + 1}/{MEMORY.rounds.length}</span>
        </div>
      </div>

      <TimerBar
        frac={phase === 'input' ? frac : 1}
        seconds={phase === 'input' ? secondsLeft : null}
        muted={phase !== 'input'}
      />

      <div className="status-row">
        <div className={`memory-status ${phase === 'input' ? 'is-live' : ''} ${phase === 'result' ? (outcome?.ok ? 'is-good' : 'is-bad') : ''}`}>
          {statusText}
        </div>
        <button className="btn-quiet" onClick={() => endRound(false, pos)} disabled={phase !== 'input'}>
          I&rsquo;ve lost it
        </button>
      </div>

      <div key={shake} className={`memory-grid ${phase === 'input' ? 'is-armed' : ''} ${shake ? 'did-shake' : ''}`}>
        {Array.from({ length: MEMORY.gridSize }, (_, i) => (
          <button
            key={i}
            className={`tile tile-${i} ${lit === i ? 'is-lit' : ''}`}
            onClick={() => press(i)}
            disabled={phase !== 'input'}
            aria-label={`tile ${i + 1}`}
          >
            <span className="tile-key">{i + 1}</span>
          </button>
        ))}
      </div>

      <div className="memory-progress">
        {sequence.map((_, i) => (
          <span key={i} className={`seq-dot ${i < pos ? 'is-hit' : ''}`} />
        ))}
      </div>

      <div className="round-foot">
        <p className="hint hint-keys">
          keys 1–9 map to the grid — <kbd>↵</kbd> banks your streak
        </p>
        <p className="hint hint-touch">tap the tiles in order</p>
      </div>
    </div>
  )
}
