import type { DailyEntry } from '../types'
import { getSession } from './auth'
import { isCloudEnabled } from '../lib/supabase'
import { cloudGetEntries, cloudUpsertEntry } from './cloud'

const LEGACY_KEY = 'moodly_entries'
let memoryStore: DailyEntry[] | null = null
let memoryUserId: string | null = null

function entriesKey(userId: string): string {
  return `moodly_entries_${userId}`
}

function readStore(userId: string): DailyEntry[] {
  if (memoryStore && memoryUserId === userId) return memoryStore
  try {
    const raw = localStorage.getItem(entriesKey(userId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as DailyEntry[]
    memoryStore = parsed.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )
    memoryUserId = userId
    return memoryStore
  } catch {
    return []
  }
}

function writeStore(userId: string, entries: DailyEntry[]): void {
  memoryStore = entries
  memoryUserId = userId
  try {
    localStorage.setItem(entriesKey(userId), JSON.stringify(entries))
  } catch {
    // localStorage unavailable
  }
}

export function clearEntriesCache(): void {
  memoryStore = null
  memoryUserId = null
}

export function migrateLegacyStorage(): void {
  try {
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    // ignore
  }
}

export function loadEntries(userId?: string): DailyEntry[] {
  const id = userId ?? getSession()?.userId
  if (!id) return []
  return readStore(id)
}

export async function fetchEntries(userId?: string): Promise<DailyEntry[]> {
  const session = getSession()
  const id = userId ?? session?.userId
  if (!id) return []

  if (isCloudEnabled && session?.token) {
    const result = await cloudGetEntries(session.token)
    if (!result.ok) return []
    memoryStore = result.entries
    memoryUserId = id
    return result.entries
  }

  return loadEntries(id)
}

export function saveEntries(entries: DailyEntry[], userId?: string): void {
  const id = userId ?? getSession()?.userId
  if (!id) return
  writeStore(id, entries)
}

export async function addEntry(
  entry: DailyEntry,
  userId?: string,
): Promise<DailyEntry[]> {
  const session = getSession()
  const id = userId ?? session?.userId
  if (!id) return []

  if (isCloudEnabled && session?.token) {
    const result = await cloudUpsertEntry(session.token, entry)
    if (!result.ok) return loadEntries(id)

    const entries = await fetchEntries(id)
    return entries
  }

  const entries = loadEntries(id)
  const filtered = entries.filter((e) => e.date !== entry.date)
  const updated = [entry, ...filtered].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
  saveEntries(updated, id)
  return updated
}

export function getEntryByDate(date: string, userId?: string): DailyEntry | undefined {
  return loadEntries(userId).find((e) => e.date === date)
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
