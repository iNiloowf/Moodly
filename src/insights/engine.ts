import type { DailyEntry } from '../types'
import { LEVEL_SCORES, MOOD_SCORES, SLEEP_SCORES } from '../types'

export interface WeeklyStats {
  avgMood: number
  avgEnergy: number
  avgSleep: number
  avgFocus: number
  avgAppetite: number
  entryCount: number
  lowEnergyDays: number
  moodTrend: 'up' | 'down' | 'stable'
}

import type { MoodlyIconName } from '../ui/icons'

export interface Insight {
  id: string
  icon: MoodlyIconName
  title: string
  message: string
  type: 'positive' | 'warning' | 'neutral'
}

function getWeekEntries(entries: DailyEntry[]): DailyEntry[] {
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  return entries.filter((e) => new Date(e.date) >= weekAgo)
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

export function calculateWeeklyStats(entries: DailyEntry[]): WeeklyStats {
  const weekEntries = getWeekEntries(entries)

  if (weekEntries.length === 0) {
    return {
      avgMood: 0,
      avgEnergy: 0,
      avgSleep: 0,
      avgFocus: 0,
      avgAppetite: 0,
      entryCount: 0,
      lowEnergyDays: 0,
      moodTrend: 'stable',
    }
  }

  const moods = weekEntries.map((e) => MOOD_SCORES[e.mood])
  const energies = weekEntries.map((e) => LEVEL_SCORES[e.energy])
  const sleeps = weekEntries.map((e) => SLEEP_SCORES[e.sleep])
  const focuses = weekEntries.map((e) => LEVEL_SCORES[e.focus])
  const appetites = weekEntries.map((e) => LEVEL_SCORES[e.appetite])

  const sorted = [...weekEntries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )
  const half = Math.ceil(sorted.length / 2)
  const firstHalf = sorted.slice(0, half)
  const secondHalf = sorted.slice(half)

  const firstAvg = avg(firstHalf.map((e) => MOOD_SCORES[e.mood]))
  const secondAvg = avg(secondHalf.map((e) => MOOD_SCORES[e.mood]))

  let moodTrend: 'up' | 'down' | 'stable' = 'stable'
  if (secondAvg - firstAvg > 0.3) moodTrend = 'up'
  else if (firstAvg - secondAvg > 0.3) moodTrend = 'down'

  return {
    avgMood: avg(moods),
    avgEnergy: avg(energies),
    avgSleep: avg(sleeps),
    avgFocus: avg(focuses),
    avgAppetite: avg(appetites),
    entryCount: weekEntries.length,
    lowEnergyDays: weekEntries.filter((e) => e.energy === 'low').length,
    moodTrend,
  }
}

export function generateInsights(entries: DailyEntry[]): Insight[] {
  const stats = calculateWeeklyStats(entries)
  const insights: Insight[] = []

  if (stats.entryCount === 0) {
    insights.push({
      id: 'no-data',
      icon: 'mood',
      title: 'Start your journey',
      message: 'Log your first check-in to unlock weekly insights!',
      type: 'neutral',
    })
    return insights
  }

  if (stats.avgMood >= 3.2 && stats.avgEnergy >= 2.2) {
    insights.push({
      id: 'productive-week',
      icon: 'sun',
      title: 'Productive week',
      message: 'You had a productive week with good mood and energy!',
      type: 'positive',
    })
  }

  if (stats.avgMood >= 3.5) {
    insights.push({
      id: 'great-mood',
      icon: 'mood',
      title: 'Mood shining bright',
      message: 'Your average mood this week has been really positive!',
      type: 'positive',
    })
  }

  if (stats.lowEnergyDays >= 3) {
    insights.push({
      id: 'low-energy-warning',
      icon: 'drop',
      title: 'Energy dip detected',
      message: `You had ${stats.lowEnergyDays} low energy days this week. Consider more rest.`,
      type: 'warning',
    })
  }

  if (stats.moodTrend === 'down') {
    insights.push({
      id: 'mood-drop',
      icon: 'drop',
      title: 'Mood trend declining',
      message: 'Your mood dipped toward the end of the week. Be kind to yourself.',
      type: 'warning',
    })
  }

  if (stats.moodTrend === 'up') {
    insights.push({
      id: 'mood-rise',
      icon: 'mood',
      title: 'Mood on the rise',
      message: 'Your mood improved throughout the week — keep it up!',
      type: 'positive',
    })
  }

  const midWeek = entries
    .filter((e) => {
      const d = new Date(e.date).getDay()
      return d >= 2 && d <= 4
    })
    .slice(0, 7)

  const midWeekLowEnergy = midWeek.filter((e) => e.energy === 'low').length
  if (midWeekLowEnergy >= 2) {
    insights.push({
      id: 'midweek-energy',
      icon: 'drop',
      title: 'Mid-week slump',
      message: 'Your energy was lower mid-week. A break might help!',
      type: 'warning',
    })
  }

  if (stats.avgSleep < 2 && stats.entryCount >= 3) {
    insights.push({
      id: 'sleep-quality',
      icon: 'sleep',
      title: 'Sleep needs attention',
      message: 'Your sleep quality has been below average this week.',
      type: 'warning',
    })
  }

  if (stats.avgSleep >= 2.5) {
    insights.push({
      id: 'good-sleep',
      icon: 'sleep',
      title: 'Restful nights',
      message: 'Great sleep quality this week — your body thanks you!',
      type: 'positive',
    })
  }

  if (insights.length === 0) {
    insights.push({
      id: 'steady-week',
      icon: 'sun',
      title: 'Steady week',
      message: 'A balanced week overall. Keep tracking to spot patterns!',
      type: 'neutral',
    })
  }

  return insights
}

export function scoreToLabel(score: number, max: number): string {
  const pct = score / max
  if (pct >= 0.8) return 'Great'
  if (pct >= 0.6) return 'Good'
  if (pct >= 0.4) return 'Okay'
  return 'Low'
}

export function scoreToPercent(score: number, max: number): number {
  return Math.round((score / max) * 100)
}
