import { useRef, useState } from 'react'
import type { DailyEntry, User } from '../types'
import {
  isCloudEnabled,
  isLocalOnlyAccount,
  syncLocalAccountToCloud,
  updateProfile,
} from '../storage/auth'
import { fileToAvatarDataUrl, formatMemberSince } from '../utils/profile'
import { ProfileAvatar } from '../ui/ProfileAvatar'
import { PageHeader } from '../ui/components'

interface ProfileScreenProps {
  user: User
  entries: DailyEntry[]
  onUpdateUser: (user: User) => void
  onLogout: () => void
  onSynced: (user: User) => void
}

export function ProfileScreen({
  user,
  entries,
  onUpdateUser,
  onLogout,
  onSynced,
}: ProfileScreenProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(user.name)
  const [bio, setBio] = useState(user.bio ?? '')
  const [goal, setGoal] = useState(user.goal ?? '')
  const [syncPassword, setSyncPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const showSyncBanner = isLocalOnlyAccount()

  const handleSave = async () => {
    setError('')
    setSuccess('')
    setSaving(true)

    const result = await updateProfile(user.id, { name, bio, goal })
    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    onUpdateUser(result.user)
    setSuccess('Profile saved ✨')
    setTimeout(() => setSuccess(''), 2000)
  }

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError('')
    setSuccess('')
    setUploading(true)

    try {
      const avatar = await fileToAvatarDataUrl(file)
      const result = await updateProfile(user.id, { avatar })
      if (!result.ok) {
        setError(result.error)
        return
      }
      onUpdateUser(result.user)
      setSuccess('Photo updated 📸')
      setTimeout(() => setSuccess(''), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload photo')
    } finally {
      setUploading(false)
    }
  }

  const handleRemovePhoto = async () => {
    const result = await updateProfile(user.id, { avatar: null })
    if (!result.ok) {
      setError(result.error)
      return
    }
    onUpdateUser(result.user)
    setSuccess('Photo removed')
    setTimeout(() => setSuccess(''), 2000)
  }

  const handleSyncToCloud = async () => {
    setError('')
    setSuccess('')
    setSyncing(true)

    const result = await syncLocalAccountToCloud(syncPassword)
    setSyncing(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setSyncPassword('')
    onSynced(result.user)
    setSuccess('Account synced! You can now log in on your phone ☁️')
    setTimeout(() => setSuccess(''), 3000)
  }

  const thisWeek = entries.filter((e) => {
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return new Date(e.date) >= weekAgo
  }).length

  return (
    <div className="animate-fade-in">
      <PageHeader title="Profile" subtitle="Your personal space 🌸" />

      {showSyncBanner && (
        <section className="mb-6 rounded-3xl border border-mint-200 bg-mint-50/80 p-5 shadow-card">
          <h3 className="text-sm font-extrabold text-gray-800">Sync to phone & PC ☁️</h3>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Your account is only on this device. Enable cloud sync to log in on your phone too.
          </p>
          <input
            type="password"
            value={syncPassword}
            onChange={(e) => setSyncPassword(e.target.value)}
            placeholder="Confirm your password"
            className="mt-3 w-full rounded-2xl border-2 border-transparent bg-white/80 px-4 py-3 text-sm font-medium text-gray-700 placeholder:text-gray-300 focus:border-mint-200 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSyncToCloud}
            disabled={syncing || !syncPassword}
            className={`mt-3 w-full rounded-2xl py-3 text-sm font-extrabold transition-all ${
              syncing || !syncPassword
                ? 'cursor-not-allowed bg-gray-200 text-gray-400'
                : 'bg-gradient-to-r from-mint-200 to-mint-300 text-gray-700 shadow-soft active:scale-[0.98]'
            }`}
          >
            {syncing ? 'Syncing…' : 'Enable cross-device sync'}
          </button>
        </section>
      )}

      {isCloudEnabled && isCloudSession(user) && (
        <div className="mb-4 rounded-2xl bg-lavender-50 px-4 py-2 text-center text-xs font-semibold text-lavender-400">
          ☁️ Synced across all your devices
        </div>
      )}

      <section className="mb-6 flex flex-col items-center rounded-3xl border border-lavender-100 bg-white/70 p-6 shadow-card">
        <div className="relative">
          <ProfileAvatar name={user.name} avatar={user.avatar} size={96} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-lavender-300 text-sm text-white shadow-soft transition hover:scale-105 active:scale-95"
            aria-label="Upload photo"
          >
            {uploading ? '…' : '📷'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoPick}
          />
        </div>

        <h2 className="mt-4 text-xl font-extrabold text-gray-800">{user.name}</h2>
        {user.bio && (
          <p className="mt-2 text-center text-sm text-gray-500">{user.bio}</p>
        )}
        <p className="mt-1 text-xs font-medium text-gray-400">
          Member since {formatMemberSince(user.createdAt)}
        </p>

        {user.avatar && (
          <button
            type="button"
            onClick={handleRemovePhoto}
            className="mt-3 text-xs font-semibold text-gray-400 transition hover:text-blush-300"
          >
            Remove photo
          </button>
        )}
      </section>

      <section className="mb-6 grid grid-cols-3 gap-3">
        {[
          { label: 'Entries', value: entries.length, emoji: '📔' },
          { label: 'This week', value: thisWeek, emoji: '📅' },
          { label: 'Streak', value: calcStreak(entries), emoji: '🔥' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white bg-white/60 p-3 text-center shadow-card"
          >
            <div className="text-lg">{stat.emoji}</div>
            <div className="text-lg font-extrabold text-gray-800">{stat.value}</div>
            <div className="text-[10px] font-bold text-gray-400">{stat.label}</div>
          </div>
        ))}
      </section>

      <section className="mb-6 space-y-4 rounded-3xl border border-lavender-100 bg-white/70 p-5 shadow-card">
        <div>
          <label className="mb-1.5 block text-sm font-bold text-gray-700">Display name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-2xl border-2 border-transparent bg-lavender-50/80 px-4 py-3 text-sm font-medium text-gray-700 focus:border-lavender-200 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold text-gray-700">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="A little about you..."
            rows={3}
            maxLength={160}
            className="w-full resize-none rounded-2xl border-2 border-transparent bg-lavender-50/80 px-4 py-3 text-sm font-medium text-gray-700 placeholder:text-gray-300 focus:border-lavender-200 focus:outline-none"
          />
          <p className="mt-1 text-right text-[10px] font-medium text-gray-400">
            {bio.length}/160
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold text-gray-700">Daily wellness goal</label>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g. Sleep by 11pm, drink water..."
            maxLength={80}
            className="w-full rounded-2xl border-2 border-transparent bg-lavender-50/80 px-4 py-3 text-sm font-medium text-gray-700 placeholder:text-gray-300 focus:border-lavender-200 focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-sm font-semibold text-blush-300">{error}</p>
        )}
        {success && (
          <p className="text-sm font-semibold text-mint-300">{success}</p>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !name.trim()}
          className={`w-full rounded-2xl py-3.5 text-sm font-extrabold transition-all ${
            saving || !name.trim()
              ? 'cursor-not-allowed bg-gray-200 text-gray-400'
              : 'bg-gradient-to-r from-lavender-300 to-lavender-400 text-white shadow-soft active:scale-[0.98]'
          }`}
        >
          {saving ? 'Saving…' : 'Save profile 💾'}
        </button>
      </section>

      <section className="rounded-3xl border border-blush-100 bg-blush-50/50 p-5">
        <h3 className="text-sm font-extrabold text-gray-700">Account</h3>
        <p className="mt-1 text-xs font-medium text-gray-400">
          {isCloudEnabled
            ? 'Your data syncs securely to the cloud.'
            : 'Your journal stays on this device only.'}
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-4 w-full rounded-2xl border-2 border-blush-200 bg-white py-3.5 text-sm font-extrabold text-blush-300 transition hover:bg-blush-50 active:scale-[0.98]"
        >
          Sign out 👋
        </button>
      </section>
    </div>
  )
}

function isCloudSession(user: User): boolean {
  return isCloudEnabled && Boolean(user.id) && !isLocalOnlyAccount()
}

function calcStreak(entries: DailyEntry[]): number {
  if (entries.length === 0) return 0

  const dates = new Set(entries.map((e) => e.date))
  let streak = 0
  const cursor = new Date()

  while (true) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
    if (!dates.has(key)) break
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}
