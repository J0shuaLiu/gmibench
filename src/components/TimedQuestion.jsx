import { useCallback, useEffect, useRef, useState } from 'react'
import { useCountdown } from '../game/useCountdown'
import TimerBar from './TimerBar'

const KIND_LABEL = {
  sequence: 'sequence',
  pattern: 'pattern',
  deduction: 'deduction',
  probability: 'probability',
  spatial: 'spatial',
}

const FLASH_MS = 620

/**
 * Generic multiple-choice question with a timer, keyboard shortcuts (1-4),
 * a lock-in flash, and speed-weighted reporting. Used by both the code
 * gauntlet and the logic round.
 */
export default function TimedQuestion({ question, index, total, seconds, section, onDone }) {
  const [locked, setLocked] = useState(null)
  const flashRef = useRef(0)

  // An abandoned run must not resurface when the pending flash timer fires.
  useEffect(() => () => window.clearTimeout(flashRef.current), [])

  const finish = useCallback(
    (choice, timeLeftFrac) => {
      const correct = choice === question.answer
      setLocked({ choice, correct })
      flashRef.current = window.setTimeout(
        () => onDone({ choice, correct, timeLeftFrac }),
        FLASH_MS,
      )
    },
    [question, onDone],
  )

  const { frac, secondsLeft, readFrac } = useCountdown(seconds * 1000, {
    runKey: index,
    active: !locked,
    onExpire: () => finish(null, 0),
  })

  const choose = useCallback(
    (i) => {
      if (locked) return
      finish(i, readFrac())
    },
    [locked, finish, readFrac],
  )

  useEffect(() => {
    const onKey = (e) => {
      // Cmd/Ctrl+1-9 switches browser tabs — never treat it as an answer.
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= question.options.length) {
        e.preventDefault()
        choose(n - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, question.options.length])

  return (
    <div className="question">
      <div className="question-head">
        <div className="pips">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`pip ${i < index ? 'is-done' : i === index ? 'is-live' : ''}`} />
          ))}
        </div>
        <div className="question-meta">
          <span className="tag">{section}</span>
          {/* logic questions have no kind — the section tag already says it */}
          {question.kind && <span className="tag tag-dim">{KIND_LABEL[question.kind]}</span>}
          <span className="tag tag-dim">
            {index + 1}/{total}
          </span>
        </div>
      </div>

      <TimerBar frac={frac} seconds={locked ? null : secondsLeft} />

      <p className="question-prompt">{question.prompt}</p>

      {question.code && (
        <pre className={`code lang-${question.lang ?? 'plain'}`}>
          <code>{question.code}</code>
        </pre>
      )}

      <div className="options">
        {question.options.map((opt, i) => {
          const isPick = locked?.choice === i
          const isAnswer = locked && i === question.answer
          const cls = [
            'option',
            isAnswer ? 'is-answer' : '',
            isPick && !locked.correct ? 'is-wrong' : '',
            locked && !isAnswer && !isPick ? 'is-faded' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <button key={i} className={cls} onClick={() => choose(i)} disabled={!!locked}>
              <kbd>{i + 1}</kbd>
              <span className="option-text">{opt}</span>
            </button>
          )
        })}
      </div>

      <div className={`question-footer ${locked ? 'is-locked' : ''}`}>
        {locked ? (
          locked.choice === null ? (
            <span className="verdict-inline is-bad">out of time</span>
          ) : locked.correct ? (
            <span className="verdict-inline is-good">correct</span>
          ) : (
            <span className="verdict-inline is-bad">nope</span>
          )
        ) : (
          <span className="hint">press 1–{question.options.length}</span>
        )}
      </div>
    </div>
  )
}
