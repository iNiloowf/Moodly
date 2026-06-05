import { supabase } from '../lib/supabase'
import type { DailyEntry, User, UserProfileUpdate } from '../types'

interface AuthPayload {
  user: User
  token: string
}

function rpcError(error: { message: string }): string {
  return error.message
}

function mapUser(raw: Record<string, unknown>): User {
  return {
    id: String(raw.id),
    name: String(raw.name),
    createdAt: String(raw.createdAt ?? raw.created_at ?? new Date().toISOString()),
    bio: raw.bio ? String(raw.bio) : undefined,
    goal: raw.goal ? String(raw.goal) : undefined,
    avatar: raw.avatar ? String(raw.avatar) : undefined,
  }
}

function mapEntry(raw: Record<string, unknown>): DailyEntry {
  let habits: DailyEntry['habits'] = []
  if (Array.isArray(raw.habits)) {
    habits = raw.habits as DailyEntry['habits']
  } else if (typeof raw.habits === 'string') {
    try {
      habits = JSON.parse(raw.habits) as DailyEntry['habits']
    } catch {
      habits = []
    }
  }

  return {
    id: String(raw.id),
    date: String(raw.date),
    mood: raw.mood as DailyEntry['mood'],
    energy: raw.energy as DailyEntry['energy'],
    sleep: raw.sleep as DailyEntry['sleep'],
    appetite: raw.appetite as DailyEntry['appetite'],
    focus: raw.focus as DailyEntry['focus'],
    note: raw.note ? String(raw.note) : undefined,
    habits,
    createdAt: String(raw.createdAt ?? raw.created_at ?? new Date().toISOString()),
  }
}

export async function cloudRegister(
  name: string,
  passwordHash: string,
): Promise<{ ok: true; data: AuthPayload } | { ok: false; error: string }> {
  const { data, error } = await supabase!.rpc('moodly_register', {
    p_name: name,
    p_password_hash: passwordHash,
  })

  if (error) return { ok: false, error: rpcError(error) }

  const payload = data as { user: Record<string, unknown>; token: string }
  return {
    ok: true,
    data: { user: mapUser(payload.user), token: payload.token },
  }
}

export async function cloudLogin(
  name: string,
  passwordHash: string,
): Promise<{ ok: true; data: AuthPayload } | { ok: false; error: string }> {
  const { data, error } = await supabase!.rpc('moodly_login', {
    p_name: name,
    p_password_hash: passwordHash,
  })

  if (error) return { ok: false, error: rpcError(error) }

  const payload = data as { user: Record<string, unknown>; token: string }
  return {
    ok: true,
    data: { user: mapUser(payload.user), token: payload.token },
  }
}

export async function cloudGetMe(
  token: string,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const { data, error } = await supabase!.rpc('moodly_get_me', { p_token: token })
  if (error) return { ok: false, error: rpcError(error) }
  return { ok: true, user: mapUser(data as Record<string, unknown>) }
}

export async function cloudUpdateProfile(
  token: string,
  updates: UserProfileUpdate,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const { data, error } = await supabase!.rpc('moodly_update_profile', {
    p_token: token,
    p_name: updates.name ?? null,
    p_bio: updates.bio ?? null,
    p_goal: updates.goal ?? null,
    p_avatar: updates.avatar === null ? null : updates.avatar ?? null,
    p_clear_avatar: updates.avatar === null,
  })

  if (error) return { ok: false, error: rpcError(error) }
  return { ok: true, user: mapUser(data as Record<string, unknown>) }
}

export async function cloudGetEntries(
  token: string,
): Promise<{ ok: true; entries: DailyEntry[] } | { ok: false; error: string }> {
  const { data, error } = await supabase!.rpc('moodly_get_entries', { p_token: token })
  if (error) return { ok: false, error: rpcError(error) }

  const rows = Array.isArray(data) ? data : data ? [data] : []
  return { ok: true, entries: rows.map((row) => mapEntry(row as Record<string, unknown>)) }
}

export async function cloudUpsertEntry(
  token: string,
  entry: DailyEntry,
): Promise<{ ok: true; entry: DailyEntry } | { ok: false; error: string }> {
  const { data, error } = await supabase!.rpc('moodly_upsert_entry', {
    p_token: token,
    p_entry: entry,
  })

  if (error) return { ok: false, error: rpcError(error) }
  return { ok: true, entry: mapEntry(data as Record<string, unknown>) }
}

export async function cloudSyncEntries(
  token: string,
  entries: DailyEntry[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  for (const entry of entries) {
    const result = await cloudUpsertEntry(token, entry)
    if (!result.ok) return result
  }
  return { ok: true }
}
