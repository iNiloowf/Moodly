import { useState } from 'react'
import { AppIcon } from '../ui/MoodlyIcon'
import { isCloudEnabled, login, register } from '../storage/auth'
import type { User } from '../types'

interface LoginScreenProps {
  onSuccess: (user: User) => void
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result =
      mode === 'login'
        ? await login(name, password)
        : await register(name, password)

    setLoading(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    onSuccess(result.user)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10 animate-fade-in">
      <div className="mb-8 flex flex-col items-center text-center">
        <AppIcon size={88} className="mb-4" />
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-800">Moodly</h1>
        <p className="mt-2 text-sm font-medium text-gray-400">
          Your cozy daily journal — sign in to save your mood
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-lavender-100 bg-white/70 p-6 shadow-card"
      >
        <div className="mb-4 flex rounded-2xl bg-lavender-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`flex-1 rounded-xl py-2 text-sm font-bold transition ${
              mode === 'login'
                ? 'bg-white text-lavender-400 shadow-soft'
                : 'text-gray-400'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError('')
            }}
            className={`flex-1 rounded-xl py-2 text-sm font-bold transition ${
              mode === 'register'
                ? 'bg-white text-lavender-400 shadow-soft'
                : 'text-gray-400'
            }`}
          >
            Sign up
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-700">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="username"
              className="w-full rounded-2xl border-2 border-transparent bg-lavender-50/80 px-4 py-3 text-sm font-medium text-gray-700 placeholder:text-gray-300 focus:border-lavender-200 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full rounded-2xl border-2 border-transparent bg-lavender-50/80 px-4 py-3 text-sm font-medium text-gray-700 placeholder:text-gray-300 focus:border-lavender-200 focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="mt-3 text-sm font-semibold text-blush-300">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !name.trim() || !password}
          className={`mt-5 w-full rounded-2xl py-4 text-base font-extrabold transition-all duration-300 ${
            loading || !name.trim() || !password
              ? 'cursor-not-allowed bg-gray-200 text-gray-400'
              : 'bg-gradient-to-r from-lavender-300 to-lavender-400 text-white shadow-soft active:scale-[0.98]'
          }`}
        >
          {loading ? 'Please wait…' : mode === 'login' ? 'Log in ✨' : 'Create account 🌸'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs font-medium text-gray-400">
        {isCloudEnabled
          ? '☁️ Synced across phone, tablet & PC'
          : '⚠️ Accounts only work on this browser until cloud sync is enabled'}
      </p>
    </div>
  )
}
