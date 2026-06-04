import type { DailyEntry, HabitTag, Mood } from '../types'
import { LEVEL_SCORES, MOOD_SCORES, SLEEP_SCORES } from '../types'

export function generateSummary(entry: DailyEntry): string {
  const { mood, energy, sleep, focus } = entry

  if (mood === 'happy' && energy === 'high' && focus === 'high') {
    return 'Today felt calm and productive ✨'
  }
  if (mood === 'happy' && energy === 'high') {
    return 'A bright, energetic day 🌟'
  }
  if (mood === 'stressed') {
    return 'Stressful day — be gentle with yourself 🫂'
  }
  if (energy === 'low') {
    return 'Low energy day detected ⚠️'
  }
  if (mood === 'low' && sleep === 'bad') {
    return 'Tough day — rest might help 💤'
  }
  if (mood === 'normal' && energy === 'medium') {
    return 'Steady day, nothing too wild 🌿'
  }
  if (sleep === 'great' && mood === 'happy') {
    return 'Well-rested and feeling good ☀️'
  }
  if (focus === 'high' && energy === 'medium') {
    return 'Focused and in the zone 🎯'
  }
  if (mood === 'low') {
    return 'A quieter emotional day 🌧️'
  }

  return 'Another day logged in your journal 📔'
}

import type { MoodlyIconName } from '../ui/icons'
import { MOOD_ICONS } from '../ui/icons'

export function getMoodIcon(mood: Mood): MoodlyIconName {
  return MOOD_ICONS[mood]
}

export function getMoodEmoji(mood: Mood): string {
  const map: Record<Mood, string> = {
    happy: '😊',
    normal: '😐',
    low: '😔',
    stressed: '😰',
  }
  return map[mood]
}

export function getMoodColor(mood: Mood): string {
  const map: Record<Mood, string> = {
    happy: 'from-mint-100 to-mint-200',
    normal: 'from-cream-100 to-cream-200',
    low: 'from-blush-100 to-blush-200',
    stressed: 'from-lavender-100 to-lavender-200',
  }
  return map[mood]
}

export function getCardAccent(mood: Mood): string {
  const map: Record<Mood, string> = {
    happy: 'border-mint-200',
    normal: 'border-cream-200',
    low: 'border-blush-200',
    stressed: 'border-lavender-200',
  }
  return map[mood]
}

export interface HabitCorrelation {
  habit: HabitTag
  emoji: string
  label: string
  avgMood: number
  avgEnergy: number
  count: number
  insight: string
}

export function analyzeHabitCorrelations(entries: DailyEntry[]): HabitCorrelation[] {
  const habitMap: Record<string, { moods: number[]; energies: number[]; count: number }> = {}

  for (const entry of entries) {
    for (const habit of entry.habits) {
      if (!habitMap[habit]) {
        habitMap[habit] = { moods: [], energies: [], count: 0 }
      }
      habitMap[habit].moods.push(MOOD_SCORES[entry.mood])
      habitMap[habit].energies.push(LEVEL_SCORES[entry.energy])
      habitMap[habit].count++
    }
  }

  const labels: Record<HabitTag, { emoji: string; label: string }> = {
    gym: { emoji: '🏋️', label: 'Gym' },
    work: { emoji: '💼', label: 'Work' },
    study: { emoji: '📚', label: 'Study' },
    social: { emoji: '👥', label: 'Social' },
    rest: { emoji: '🛋️', label: 'Rest' },
  }

  return Object.entries(habitMap)
    .map(([habit, data]) => {
      const avgMood = data.moods.reduce((a, b) => a + b, 0) / data.moods.length
      const avgEnergy = data.energies.reduce((a, b) => a + b, 0) / data.energies.length
      let insight = 'Neutral impact on your mood'
      if (avgMood >= 3.5) insight = 'Usually lifts your mood ✨'
      else if (avgMood >= 3) insight = 'Keeps things balanced 🌿'
      else if (avgMood < 2.5) insight = 'May drain your energy ⚠️'

      return {
        habit: habit as HabitTag,
        emoji: labels[habit as HabitTag].emoji,
        label: labels[habit as HabitTag].label,
        avgMood,
        avgEnergy,
        count: data.count,
        insight,
      }
    })
    .sort((a, b) => b.count - a.count)
}

export { MOOD_SCORES, LEVEL_SCORES, SLEEP_SCORES }
