import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS, TOTAL } from '../game/config'
import { tierFor, nextTier, roastFor, NEAR_MISS_LINES, NEAR_MISS_THRESHOLD } from '../data/verdicts'
import { percentileFor, formatPercentile, beatsLine } from '../data/percentiles'
import { easeOutQuint } from '../game/util'
import { shareText, copyToClipboard } from '../game/share'
import { recordRun } from '../game/storage'
import Analyzing from './Analyzing'

const COUNT_MS = 2200

function useCountUp(target, active) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active) return
    const start = performance.now()
    let raf = 0
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / COUNT_MS)
      setValue(Math.round(easeOutQuint(t) * target))
      if (t >= 1) return
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, target])

  return value
}

export default function ScoreReveal({ run, onRestart }) {
  const { total, sections } = run
  const [stage, setStage] = useState('analyzing') // analyzing | count | verdict
  const [copied, setCopied] = useState(false)
  const [stats, setStats] = useState(null)
  const recorded = useRef(false)

  // Writing to localStorage is a side effect, so it belongs in an effect and
  // not in the render path. The ref keeps StrictMode's double-invoke from
  // counting the run twice.
  useEffect(() => {
    if (recorded.current) return
    recorded.current = true
    setStats(recordRun(total))
  }, [total])

  const tier = useMemo(() => tierFor(total), [total])
  const up = useMemo(() => nextTier(total), [total])
  const percentile = useMemo(() => percentileFor(total), [total])
  const seed = useMemo(() => total + Math.floor(Math.random() * 1000), [total])
  const roast = useMemo(() => roastFor(tier, seed), [tier, seed])

  const gap = up ? up.min - total : null
  const nearMiss = gap != null && gap > 0 && gap <= NEAR_MISS_THRESHOLD
  const nearMissLine = nearMiss ? NEAR_MISS_LINES[seed % NEAR_MISS_LINES.length](gap, up.name) : null

  const value = useCountUp(total, stage !== 'analyzing')

  // The verdict slams in a beat after the count-up lands.
  useEffect(() => {
    if (stage !== 'count') return
    const t = setTimeout(() => setStage('verdict'), COUNT_MS + 260)
    return () => clearTimeout(t)
  }, [stage])

  const copy = useCallback(async () => {
    const ok = await copyToClipboard(shareText({ total, sections, percentile, tier }))
    setCopied(ok)
    setTimeout(() => setCopied(false), 2200)
  }, [total, sections, percentile, tier])

  useEffect(() => {
    if (stage !== 'verdict') return
    const onKey = (e) => {
      // Cmd/Ctrl combos belong to the browser: Cmd+C is the user copying their
      // own selection and Cmd+R is a reload, neither is a shortcut of ours.
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter' || e.key === 'r') onRestart()
      if (e.key === 'c') copy()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stage, onRestart, copy])

  if (stage === 'analyzing') {
    return (
      <div className="screen screen-center">
        <Analyzing onDone={() => setStage('count')} />
      </div>
    )
  }

  const showVerdict = stage === 'verdict'

  return (
    <div className="screen reveal">
      <div className="reveal-scorewrap">
        <div className="reveal-label">GMI SCORE</div>
        <div className="reveal-score" style={{ color: showVerdict ? tier.color : undefined }}>
          {value}
          <span className="reveal-outof">/{TOTAL}</span>
        </div>
      </div>

      {showVerdict && (
        <>
          <div className="verdict-card" style={{ '--tier': tier.color }}>
            <div className="verdict-slam">{tier.name}</div>
            <p className="verdict-roast">{roast}</p>
            {nearMissLine && <p className="verdict-nearmiss">{nearMissLine}</p>}
          </div>

          <div className="reveal-percentile">
            <strong>{formatPercentile(percentile)}</strong>
            <span>{beatsLine(percentile)}</span>
          </div>
        </>
      )}

      <div className={`breakdown ${showVerdict ? 'is-in' : ''}`}>
        {SECTIONS.map((s, i) => {
          const sec = sections[s.key]
          const pct = (sec.points / sec.max) * 100
          return (
            <div className="breakdown-row" key={s.key} style={{ animationDelay: `${i * 70}ms` }}>
              <span className="breakdown-icon">{s.icon}</span>
              <span className="breakdown-name">{s.name}</span>
              <span className="breakdown-track">
                <span
                  className="breakdown-fill"
                  style={{ width: showVerdict ? `${pct}%` : '0%', background: tier.color }}
                />
              </span>
              <span className="breakdown-detail">{sec.detail}</span>
              <span className="breakdown-points">
                {sec.points}
                <em>/{sec.max}</em>
              </span>
            </div>
          )
        })}
      </div>

      {showVerdict && (
        <>
          <div className="reveal-best">
            {stats &&
              (stats.isNewBest && stats.runs > 1 ? (
                <span className="is-new">new personal best</span>
              ) : (
                <span>
                  personal best {stats.best} · {stats.runs} run{stats.runs === 1 ? '' : 's'}
                </span>
              ))}
          </div>

          <div className="actions">
            <button className="btn btn-primary" onClick={copy}>
              {copied ? 'copied ✓' : 'copy results'}
              <kbd>C</kbd>
            </button>
            <button className="btn" onClick={onRestart}>
              run it back
              <kbd>↵</kbd>
            </button>
          </div>

          <pre className="share-preview">{shareText({ total, sections, percentile, tier })}</pre>
        </>
      )}
    </div>
  )
}
