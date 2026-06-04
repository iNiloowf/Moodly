import type { Session, User, UserProfileUpdate } from '../types'
import { isCloudEnabled } from '../lib/supabase'
import {
  cloudGetMe,
  cloudLogin,
  cloudRegister,
  cloudSyncEntries,
  cloudUpdateProfile,
} from './cloud'
import { loadEntries } from './entries'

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

export async function hashPassword(password: string): Promise<string> {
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

function saveSession(session: Session): void {
  writeJson(SESSION_KEY, session)
}

export function isCloudSession(): boolean {
  return Boolean(getSession()?.token)
}

export function isLocalOnlyAccount(): boolean {
  return Boolean(getSession()) && !getSession()?.token && isCloudEnabled
}

export function getCurrentUser(): User | null {
  const session = getSession()
  if (!session) return null

  if (session.user) return session.user

  if (!isCloudEnabled) {
    return loadUsers().find((u) => u.id === session.userId) ?? null
  }

  return null
}

export async function restoreCloudSession(): Promise<User | null> {
  const session = getSession()
  if (!isCloudEnabled || !session?.token) return getCurrentUser()

  const result = await cloudGetMe(session.token)
  if (!result.ok) {
    logout()
    return null
  }

  saveSession({
    userId: result.user.id,
    name: result.user.name,
    token: session.token,
    user: result.user,
  })

  return result.user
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

  const passwordHash = await hashPassword(password)

  if (isCloudEnabled) {
    const result = await cloudRegister(trimmedName, passwordHash)
    if (!result.ok) return result

    saveSession({
      userId: result.data.user.id,
      name: result.data.user.name,
      token: result.data.token,
      user: result.data.user,
    })

    return { ok: true, user: result.data.user }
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
    passwordHash,
    createdAt: new Date().toISOString(),
  }

  saveUsers([...users, user])
  saveSession({ userId: user.id, name: user.name, user })

  return { ok: true, user }
}

export async function login(
  name: string,
  password: string,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const trimmedName = name.trim()
  const passwordHash = await hashPassword(password)

  if (isCloudEnabled) {
    const result = await cloudLogin(trimmedName, passwordHash)
    if (!result.ok) {
      if (result.error.includes('Account not found')) {
        return {
          ok: false,
          error: 'Account not found. Sign up on any device first, then log in here.',
        }
      }
      return result
    }

    saveSession({
      userId: result.data.user.id,
      name: result.data.user.name,
      token: result.data.token,
      user: result.data.user,
    })

    return { ok: true, user: result.data.user }
  }

  const users = loadUsers()
  const user = users.find(
    (u) => u.name.toLowerCase() === trimmedName.toLowerCase(),
  )

  if (!user) {
    return {
      ok: false,
      error: 'Account not found on this device. Cloud sync is off — create a new account here or enable Supabase.',
    }
  }

  if (user.passwordHash !== passwordHash) {
    return { ok: false, error: 'Wrong password' }
  }

  saveSession({ userId: user.id, name: user.name, user })
  return { ok: true, user }
}

export async function syncLocalAccountToCloud(
  password: string,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  if (!isCloudEnabled) {
    return { ok: false, error: 'Cloud sync is not configured' }
  }

  const session = getSession()
  const localUser = getCurrentUser()
  if (!session || !localUser || session.token) {
    return { ok: false, error: 'Nothing to sync' }
  }

  const passwordHash = await hashPassword(password)
  if (localUser.passwordHash && localUser.passwordHash !== passwordHash) {
    return { ok: false, error: 'Wrong password' }
  }

  const localEntries = loadEntries(localUser.id)
  let authResult = await cloudRegister(localUser.name, passwordHash)

  if (!authResult.ok && authResult.error.includes('already exists')) {
    authResult = await cloudLogin(localUser.name, passwordHash)
  }

  if (!authResult.ok) return authResult

  const syncResult = await cloudSyncEntries(authResult.data.token, localEntries)
  if (!syncResult.ok) return syncResult

  if (localUser.bio || localUser.goal || localUser.avatar) {
    await cloudUpdateProfile(authResult.data.token, {
      bio: localUser.bio,
      goal: localUser.goal,
      avatar: localUser.avatar,
    })
  }

  const refreshed = await cloudGetMe(authResult.data.token)
  const user = refreshed.ok ? refreshed.user : authResult.data.user

  saveSession({
    userId: user.id,
    name: user.name,
    token: authResult.data.token,
    user,
  })

  return { ok: true, user }
}

export function logout(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}

export async function updateProfile(
  userId: string,
  updates: UserProfileUpdate,
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const session = getSession()
  if (!session || session.userId !== userId) {
    return { ok: false, error: 'Not signed in' }
  }

  if (isCloudEnabled && session.token) {
    const result = await cloudUpdateProfile(session.token, updates)
    if (!result.ok) return result

    saveSession({
      ...session,
      name: result.user.name,
      user: result.user,
    })

    return result
  }

  const users = loadUsers()
  const index = users.findIndex((u) => u.id === userId)
  if (index === -1) {
    return { ok: false, error: 'User not found' }
  }

  const current = users[index]

  if (updates.name !== undefined) {
    const trimmedName = updates.name.trim()
    if (trimmedName.length < 2) {
      return { ok: false, error: 'Name must be at least 2 characters' }
    }
    const taken = users.some(
      (u) => u.id !== userId && u.name.toLowerCase() === trimmedName.toLowerCase(),
    )
    if (taken) {
      return { ok: false, error: 'This name is already taken' }
    }
    current.name = trimmedName
  }

  if (updates.bio !== undefined) {
    current.bio = updates.bio.trim().slice(0, 160) || undefined
  }

  if (updates.goal !== undefined) {
    current.goal = updates.goal.trim().slice(0, 80) || undefined
  }

  if (updates.avatar !== undefined) {
    current.avatar = updates.avatar ?? undefined
  }

  users[index] = current
  saveUsers(users)
  saveSession({ ...session, name: current.name, user: current })

  return { ok: true, user: current }
}

export { isCloudEnabled } from '../lib/supabase'
