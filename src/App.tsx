import { useState, useCallback, useEffect } from 'react'
import type { DailyEntry, TabId, User } from './types'
import { getCurrentUser, logout, restoreCloudSession, isCloudEnabled } from './storage/auth'
import { addEntry, fetchEntries, clearEntriesCache, migrateLegacyStorage, getTodayDate } from './storage/entries'
import { BottomNav } from './ui/components'
import { CheckInFlow } from './journal/CheckInFlow'
import { HomeScreen } from './pages/HomeScreen'
import { JournalScreen } from './pages/JournalScreen'
import { InsightsScreen } from './pages/InsightsScreen'
import { TimelineScreen } from './pages/TimelineScreen'
import { ProfileScreen } from './pages/ProfileScreen'
import { LoginScreen } from './pages/LoginScreen'

export default function App() {
  const [user, setUser] = useState<User | null>(() => getCurrentUser())
  const [entries, setEntries] = useState<DailyEntry[]>([])
  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [checkInEntry, setCheckInEntry] = useState<DailyEntry | undefined>()
  const [insightsKey, setInsightsKey] = useState(0)
  const [booting, setBooting] = useState(isCloudEnabled)

  useEffect(() => {
    migrateLegacyStorage()
  }, [])

  useEffect(() => {
    let cancelled = false

    async function boot() {
      if (isCloudEnabled) {
        const restored = await restoreCloudSession()
        if (!cancelled && restored) setUser(restored)
      }
      if (!cancelled) setBooting(false)
    }

    boot()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!user) {
        clearEntriesCache()
        setEntries([])
        return
      }

      const data = await fetchEntries(user.id)
      if (!cancelled) setEntries(data)
    }

    if (!booting) load()
    return () => {
      cancelled = true
    }
  }, [user, booting])

  const handleTabChange = useCallback((tab: TabId) => {
    if (tab === 'insights') {
      setInsightsKey((k) => k + 1)
    }
    setActiveTab(tab)
  }, [])

  const todayEntry = entries.find((e) => e.date === getTodayDate())

  const handleSave = useCallback(
    async (entry: DailyEntry) => {
      if (!user) throw new Error('Not signed in')

      const { entries: updated } = await addEntry(entry, user.id)
      setEntries(updated)

      if (updated.length === 0) {
        throw new Error('Save failed — please try again')
      }
    },
    [user],
  )

  const openCheckIn = useCallback((entry?: DailyEntry) => {
    setCheckInEntry(entry)
    setCheckInOpen(true)
  }, [])

  const closeCheckIn = useCallback(() => {
    setCheckInOpen(false)
    setCheckInEntry(undefined)
  }, [])

  const handleLogin = useCallback(async (loggedInUser: User) => {
    setUser(loggedInUser)
    const data = await fetchEntries(loggedInUser.id)
    setEntries(data)
  }, [])

  const handleUpdateUser = useCallback((updated: User) => {
    setUser(updated)
  }, [])

  const handleLogout = useCallback(() => {
    logout()
    clearEntriesCache()
    setUser(null)
    setEntries([])
    setActiveTab('home')
    setCheckInOpen(false)
    setCheckInEntry(undefined)
  }, [])

  if (booting) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm font-semibold text-gray-400">
        Loading Moodly…
      </div>
    )
  }

  if (!user) {
    return <LoginScreen onSuccess={handleLogin} />
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md">
      <main className="px-5 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))]">
        {activeTab === 'home' && (
          <HomeScreen
            entries={entries}
            user={user}
            onCheckIn={() => openCheckIn(todayEntry)}
            onOpenProfile={() => setActiveTab('profile')}
          />
        )}
        {activeTab === 'journal' && (
          <JournalScreen entries={entries} onEditEntry={openCheckIn} />
        )}
        {activeTab === 'insights' && (
          <InsightsScreen key={insightsKey} entries={entries} />
        )}
        {activeTab === 'timeline' && <TimelineScreen entries={entries} />}
        {activeTab === 'profile' && (
          <ProfileScreen
            user={user}
            entries={entries}
            onUpdateUser={handleUpdateUser}
            onLogout={handleLogout}
            onSynced={async (syncedUser) => {
              setUser(syncedUser)
              setEntries(await fetchEntries(syncedUser.id))
            }}
          />
        )}
      </main>

      <BottomNav active={activeTab} onChange={handleTabChange} />

      <CheckInFlow
        open={checkInOpen}
        onClose={closeCheckIn}
        onSave={handleSave}
        existingEntry={checkInEntry}
      />
    </div>
  )
}
