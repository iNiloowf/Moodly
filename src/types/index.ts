import type { MoodlyIconName } from '../ui/icons'

export type Mood = 'happy' | 'normal' | 'low' | 'stressed'
export type Level = 'low' | 'medium' | 'high'
export type SleepQuality = 'bad' | 'okay' | 'great'
export type HabitTag = 'gym' | 'work' | 'study' | 'social' | 'rest'

export interface DailyEntry {
  id: string
  date: string
  mood: Mood
  energy: Level
  sleep: SleepQuality
  appetite: Level
  focus: Level
  note?: string
  habits: HabitTag[]
  createdAt: string
}

export type TabId = 'home' | 'journal' | 'insights' | 'timeline'

export interface CheckInDraft {
  mood: Mood | null
  energy: Level | null
  sleep: SleepQuality | null
  appetite: Level | null
  focus: Level | null
  note: string
  habits: HabitTag[]
}

export const MOOD_OPTIONS: { value: Mood; icon: MoodlyIconName; label: string }[] = [
  { value: 'happy', icon: 'mood', label: 'Happy' },
  { value: 'normal', icon: 'sun', label: 'Normal' },
  { value: 'low', icon: 'drop', label: 'Low' },
  { value: 'stressed', icon: 'sleep', label: 'Stressed' },
]

export const LEVEL_OPTIONS: { value: Level; icon: MoodlyIconName; label: string }[] = [
  { value: 'low', icon: 'drop', label: 'Low' },
  { value: 'medium', icon: 'sun', label: 'Medium' },
  { value: 'high', icon: 'mood', label: 'High' },
]

export const SLEEP_OPTIONS: { value: SleepQuality; icon: MoodlyIconName; label: string }[] = [
  { value: 'bad', icon: 'sleep', label: 'Bad' },
  { value: 'okay', icon: 'sun', label: 'Okay' },
  { value: 'great', icon: 'mood', label: 'Great' },
]

export const HABIT_OPTIONS: { value: HabitTag; emoji: string; label: string }[] = [
  { value: 'gym', emoji: '🏋️', label: 'Gym' },
  { value: 'work', emoji: '💼', label: 'Work' },
  { value: 'study', emoji: '📚', label: 'Study' },
  { value: 'social', emoji: '👥', label: 'Social' },
  { value: 'rest', emoji: '🛋️', label: 'Rest' },
]

export const MOOD_SCORES: Record<Mood, number> = {
  happy: 4,
  normal: 3,
  low: 2,
  stressed: 1,
}

export const LEVEL_SCORES: Record<Level, number> = {
  low: 1,
  medium: 2,
  high: 3,
}

export const SLEEP_SCORES: Record<SleepQuality, number> = {
  bad: 1,
  okay: 2,
  great: 3,
}
