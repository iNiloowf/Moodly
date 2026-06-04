import { useState, useCallback, useEffect } from 'react'
import type { DailyEntry, TabId, User } from './types'
import { getCurrentUser, logout } from './storage/auth'
import { addEntry, loadEntries, clearEntriesCache, migrateLegacyStorage, getTodayDate } from './storage/entries'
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

  useEffect(() => {
    migrateLegacyStorage()
  }, [])

  useEffect(() => {
    if (user) {
      setEntries(loadEntries(user.id))
    } else {
      clearEntriesCache()
      setEntries([])
    }
  }, [user])

  const todayEntry = entries.find((e) => e.date === getTodayDate())

  const handleSave = useCallback(
    (entry: DailyEntry) => {
      if (!user) return
      const updated = addEntry(entry, user.id)
      setEntries(updated)
    },
    [user],
  )

  const handleCheckIn = useCallback(() => {
    setCheckInOpen(true)
  }, [])

  const handleLogin = useCallback((loggedInUser: User) => {
    setUser(loggedInUser)
    setEntries(loadEntries(loggedInUser.id))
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
  }, [])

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
            onCheckIn={handleCheckIn}
            onOpenProfile={() => setActiveTab('profile')}
          />
        )}
        {activeTab === 'journal' && <JournalScreen entries={entries} />}
        {activeTab === 'insights' && <InsightsScreen entries={entries} />}
        {activeTab === 'timeline' && <TimelineScreen entries={entries} />}
        {activeTab === 'profile' && (
          <ProfileScreen
            user={user}
            entries={entries}
            onUpdateUser={handleUpdateUser}
            onLogout={handleLogout}
          />
        )}
      </main>

      <BottomNav active={activeTab} onChange={setActiveTab} />

      <CheckInFlow
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        onSave={handleSave}
        existingEntry={todayEntry}
      />
    </div>
  )
}
