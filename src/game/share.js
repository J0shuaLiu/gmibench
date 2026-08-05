import { SECTIONS, TOTAL } from './config.js'
import { formatPercentile } from '../data/percentiles.js'

const BLOCKS = 10

function bar(points, max) {
  const filled = Math.round((points / max) * BLOCKS)
  return '█'.repeat(filled) + '░'.repeat(BLOCKS - filled)
}

function siteLine() {
  if (typeof window === 'undefined') return 'gmi bench'
  const host = window.location.host
  if (!host || host.startsWith('localhost') || host.startsWith('127.')) return 'gmi bench'
  return host
}

export function shareText({ total, sections, percentile, tier }) {
  const rows = SECTIONS.map((s) => {
    const sec = sections[s.key]
    return `${s.icon} ${bar(sec.points, sec.max)} ${sec.points}/${sec.max}`
  })

  return [
    `gmi bench — ${total}/${TOTAL}`,
    `${tier.name} · ${formatPercentile(percentile)}`,
    '',
    ...rows,
    '',
    siteLine(),
  ].join('\n')
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Safari/permission fallback
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }
}
