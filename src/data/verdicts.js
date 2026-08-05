// Verdict tiers, low to high. `min` is inclusive, ranges must be contiguous 0..1000.
export const TIERS = [
  {
    min: 0,
    max: 149,
    name: 'NGMI. it’s not for u',
    short: 'NGMI (derogatory)',
    color: '#ff4d5e',
    roasts: [
      'Have you considered a career in anything else. Genuinely. We’re asking.',
      'This score has been forwarded to your parents for review.',
      'You didn’t fail the benchmark so much as the benchmark filed a restraining order.',
    ],
  },
  {
    min: 150,
    max: 299,
    name: 'NGMI',
    short: 'NGMI',
    color: '#ff7a45',
    roasts: [
      'The tutorial hell you’re in has a 5-star review from you.',
      'You have watched 400 hours of video and written 40 lines of code.',
      'Your GitHub is 11 repos, all forked, all named after the tutorial.',
    ],
  },
  {
    min: 300,
    max: 449,
    name: 'Idea Guy',
    short: 'Idea Guy',
    color: '#ffb020',
    roasts: [
      'You will describe apps at parties for the rest of your life. Someone else will build them.',
      'You have a co-founder. He also can’t code. You’re calling it a "founding team."',
      'Your Notion is immaculate. Your repo is a README.',
    ],
  },
  {
    min: 450,
    max: 599,
    name: 'Bootcamp Final Boss',
    short: 'Bootcamp Final Boss',
    color: '#ffd166',
    roasts: [
      'Gonna make it… to the technical screen. Godspeed.',
      'You can build anything, as long as it’s a to-do app with auth.',
      'Dangerously close. Genuinely. Do 200 more of these and you’re dangerous.',
    ],
  },
  {
    min: 600,
    max: 749,
    name: 'L4 Engineer',
    short: 'L4 Engineer',
    color: '#7ee787',
    roasts: [
      'You will make it. To a comfortable mid-level role you’ll describe as "temporary" for 9 years.',
      'Competent. Employed. Quietly resentful of the design system. Perfect.',
      'You ship. Nobody writes docs about it. That’s the job.',
    ],
  },
  {
    min: 750,
    max: 874,
    name: 'GMI',
    short: 'GMI',
    color: '#4ade80',
    roasts: [
      'Certified Gonna Make It. Equity may or may not be worth anything.',
      'You are the person other engineers DM instead of reading the docs.',
      'Gonna make it. The only remaining risk is that you accept a title instead of a raise.',
    ],
  },
  {
    min: 875,
    max: 949,
    name: 'Staff Engineer (Feared)',
    short: 'Staff Engineer (Feared)',
    color: '#22d3ee',
    roasts: [
      'You win arguments in code review by silence alone. GMI, terrifyingly.',
      'Three teams changed their roadmap because of one comment you left on a Tuesday.',
      'Your calendar is a warning. Your PRs are a formality.',
    ],
  },
  {
    min: 950,
    max: 1000,
    name: 'AGI',
    short: 'AGI',
    color: '#c084fc',
    roasts: [
      'You are the benchmark now. Please close this tab and touch grass.',
      'We ran the test on you. It failed. You passed.',
      'Scaling laws are just your resume plotted over time.',
    ],
  },
]

export function tierFor(score) {
  return TIERS.find((t) => score >= t.min && score <= t.max) ?? TIERS[0]
}

export function nextTier(score) {
  const i = TIERS.findIndex((t) => score >= t.min && score <= t.max)
  return i >= 0 && i < TIERS.length - 1 ? TIERS[i + 1] : null
}

export function roastFor(tier, seed) {
  return tier.roasts[Math.abs(seed) % tier.roasts.length]
}

// Shown when you were agonisingly close to the next tier up.
export const NEAR_MISS_LINES = [
  (gap, name) => `You were ${gap} points from ${name}. That’s the story of your career, isn’t it.`,
  (gap, name) => `${gap} points short of ${name}. Somewhere, a recruiter just closed your tab.`,
  (gap, name) => `${gap} points from ${name}. We rounded down on purpose.`,
]

export const NEAR_MISS_THRESHOLD = 12
