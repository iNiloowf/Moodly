import type { Session, User } from '../types'

const USERS_KEY = 'moodly_users'
const SESSION_KEY = 'moodly_session'

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage unavailable
  }
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function loadUsers(): User[] {
  return readJson<User[]>(USERS_KEY, [])
}

function saveUsers(users: User[]): void {
  writeJson(USERS_KEY, users)
}

export function getSession(): Session | null {
  return readJson<Session | null>(SESSION_KEY, null)
}

export function getCurrentUser(): User | null {
  const session = getSession()
  if (!session) return null
  return loadUsers().find((u) => u.id === session.userId) ?? null
}

export async function register(
  name: string,
  password: string,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const trimmedName = name.trim()
  if (trimmedName.length < 2) {
    return { ok: false, error: 'Name must be at least 2 characters' }
  }
  if (password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters' }
  }

  const users = loadUsers()
  const exists = users.some(
    (u) => u.name.toLowerCase() === trimmedName.toLowerCase(),
  )
  if (exists) {
    return { ok: false, error: 'An account with this name already exists' }
  }

  const user: User = {
    id: crypto.randomUUID(),
    name: trimmedName,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  }

  saveUsers([...users, user])
  writeJson(SESSION_KEY, { userId: user.id, name: user.name })

  return { ok: true, user }
}

export async function login(
  name: string,
  password: string,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const trimmedName = name.trim()
  const users = loadUsers()
  const user = users.find(
    (u) => u.name.toLowerCase() === trimmedName.toLowerCase(),
  )

  if (!user) {
    return { ok: false, error: 'Account not found' }
  }

  const passwordHash = await hashPassword(password)
  if (user.passwordHash !== passwordHash) {
    return { ok: false, error: 'Wrong password' }
  }

  writeJson(SESSION_KEY, { userId: user.id, name: user.name })
  return { ok: true, user }
}

export function logout(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}
