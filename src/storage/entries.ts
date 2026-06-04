import type { DailyEntry } from '../types'

const STORAGE_KEY = 'moodly_entries'
let memoryStore: DailyEntry[] | null = null

function readStore(): DailyEntry[] {
  if (memoryStore) return memoryStore
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as DailyEntry[]
    return parsed.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )
  } catch {
    return []
  }
}

function writeStore(entries: DailyEntry[]): void {
  memoryStore = entries
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // localStorage unavailable — memory fallback only
  }
}

export function loadEntries(): DailyEntry[] {
  return readStore()
}

export function saveEntries(entries: DailyEntry[]): void {
  writeStore(entries)
}

export function addEntry(entry: DailyEntry): DailyEntry[] {
  const entries = loadEntries()
  const filtered = entries.filter((e) => e.date !== entry.date)
  const updated = [entry, ...filtered].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
  saveEntries(updated)
  return updated
}

export function getEntryByDate(date: string): DailyEntry | undefined {
  return loadEntries().find((e) => e.date === date)
}

export function getTodayDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  const today = getTodayDate()
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`

  if (dateStr === today) return 'Today'
  if (dateStr === yesterdayStr) return 'Yesterday'

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function seedDemoEntries(): DailyEntry[] {
  const existing = loadEntries()
  if (existing.length > 0) return existing

  const demo: DailyEntry[] = []
  const moods = ['happy', 'normal', 'low', 'stressed', 'happy', 'normal', 'happy'] as const
  const energies = ['high', 'medium', 'low', 'medium', 'high', 'low', 'medium'] as const
  const sleeps = ['great', 'okay', 'bad', 'okay', 'great', 'okay', 'great'] as const
  const habitsList = [
    ['gym', 'work'],
    ['work', 'study'],
    ['rest'],
    ['work'],
    ['gym', 'social'],
    ['study', 'rest'],
    ['social', 'rest'],
  ] as const

  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const dateStr = `${year}-${month}-${day}`
    const idx = 6 - i
    demo.push({
      id: `demo-${idx}`,
      date: dateStr,
      mood: moods[idx],
      energy: energies[idx],
      sleep: sleeps[idx],
      appetite: energies[idx],
      focus: energies[idx],
      habits: [...habitsList[idx]],
      note: idx === 3 ? 'Felt overwhelmed with deadlines' : undefined,
      createdAt: d.toISOString(),
    })
  }

  saveEntries(demo)
  return demo
}
