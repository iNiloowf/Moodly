import { useRef, useState } from 'react'
import type { DailyEntry, User } from '../types'
import { updateProfile } from '../storage/auth'
import { fileToAvatarDataUrl, formatMemberSince } from '../utils/profile'
import { ProfileAvatar } from '../ui/ProfileAvatar'
import { PageHeader } from '../ui/components'

interface ProfileScreenProps {
  user: User
  entries: DailyEntry[]
  onUpdateUser: (user: User) => void
  onLogout: () => void
}

export function ProfileScreen({
  user,
  entries,
  onUpdateUser,
  onLogout,
}: ProfileScreenProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(user.name)
  const [bio, setBio] = useState(user.bio ?? '')
  const [goal, setGoal] = useState(user.goal ?? '')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleSave = () => {
    setError('')
    setSuccess('')
    setSaving(true)

    const result = updateProfile(user.id, { name, bio, goal })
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
      const result = updateProfile(user.id, { avatar })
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

  const handleRemovePhoto = () => {
    const result = updateProfile(user.id, { avatar: null })
    if (!result.ok) {
      setError(result.error)
      return
    }
    onUpdateUser(result.user)
    setSuccess('Photo removed')
    setTimeout(() => setSuccess(''), 2000)
  }

  const thisWeek = entries.filter((e) => {
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return new Date(e.date) >= weekAgo
  }).length

  return (
    <div className="animate-fade-in">
      <PageHeader title="Profile" subtitle="Your personal space 🌸" />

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
          Your journal stays private on this device.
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
