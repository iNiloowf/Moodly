export type MoodlyIconName = 'mood' | 'sleep' | 'drop' | 'sun'

export const ICONS: Record<MoodlyIconName, string> = {
  mood: '/icons/mood.png',
  sleep: '/icons/sleep.png',
  drop: '/icons/drop.png',
  sun: '/icons/sun.png',
}

export const APP_ICON = '/icons/app-icon.png'

/** Map moods to the closest matching custom icon */
export const MOOD_ICONS: Record<string, MoodlyIconName> = {
  happy: 'mood',
  normal: 'sun',
  low: 'drop',
  stressed: 'sleep',
}

/** Category icons for check-in sections */
export const CATEGORY_ICONS = {
  mood: 'mood',
  energy: 'drop',
  sleep: 'sleep',
  appetite: 'drop',
  focus: 'sun',
} as const satisfies Record<string, MoodlyIconName>

/** Bottom navigation icons */
export const TAB_ICONS: Record<string, MoodlyIconName> = {
  home: 'mood',
  journal: 'mood',
  insights: 'sun',
  timeline: 'sun',
}

/** Stat bar icons for insights */
export const STAT_ICONS: Record<string, MoodlyIconName> = {
  mood: 'mood',
  energy: 'drop',
  sleep: 'sleep',
  focus: 'sun',
}
