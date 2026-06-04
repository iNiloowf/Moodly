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

export type TabId = 'home' | 'journal' | 'insights' | 'timeline' | 'profile'

export interface CheckInDraft {
  mood: Mood | null
  energy: Level | null
  sleep: SleepQuality | null
  appetite: Level | null
  focus: Level | null
  note: string
  habits: HabitTag[]
}

export interface User {
  id: string
  name: string
  passwordHash?: string
  createdAt: string
  bio?: string
  goal?: string
  avatar?: string
}

export interface UserProfileUpdate {
  name?: string
  bio?: string
  goal?: string
  avatar?: string | null
}

export interface Session {
  userId: string
  name: string
  token?: string
  user?: User
}

export const MOOD_OPTIONS: { value: Mood; emoji: string; label: string }[] = [
  { value: 'happy', emoji: '😊', label: 'Happy' },
  { value: 'normal', emoji: '😐', label: 'Normal' },
  { value: 'low', emoji: '😔', label: 'Low' },
  { value: 'stressed', emoji: '😰', label: 'Stressed' },
]

export const LEVEL_OPTIONS: { value: Level; emoji: string; label: string }[] = [
  { value: 'low', emoji: '🔋', label: 'Low' },
  { value: 'medium', emoji: '⚡', label: 'Medium' },
  { value: 'high', emoji: '🔥', label: 'High' },
]

export const SLEEP_OPTIONS: { value: SleepQuality; emoji: string; label: string }[] = [
  { value: 'bad', emoji: '😴', label: 'Bad' },
  { value: 'okay', emoji: '💤', label: 'Okay' },
  { value: 'great', emoji: '✨', label: 'Great' },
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
