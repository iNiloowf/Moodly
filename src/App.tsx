import { useState, useCallback, useEffect } from 'react'
import type { DailyEntry, TabId } from './types'
import { addEntry, seedDemoEntries, getTodayDate } from './storage/entries'
import { BottomNav } from './ui/components'
import { CheckInFlow } from './journal/CheckInFlow'
import { HomeScreen } from './pages/HomeScreen'
import { JournalScreen } from './pages/JournalScreen'
import { InsightsScreen } from './pages/InsightsScreen'
import { TimelineScreen } from './pages/TimelineScreen'

export default function App() {
  const [entries, setEntries] = useState<DailyEntry[]>(() => seedDemoEntries())
  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [checkInOpen, setCheckInOpen] = useState(false)

  useEffect(() => {
    setEntries(seedDemoEntries())
  }, [])

  const todayEntry = entries.find((e) => e.date === getTodayDate())

  const handleSave = useCallback((entry: DailyEntry) => {
    const updated = addEntry(entry)
    setEntries(updated)
  }, [])

  const handleCheckIn = useCallback(() => {
    setCheckInOpen(true)
  }, [])

  return (
    <div className="mx-auto min-h-dvh max-w-md">
      <main className="px-5 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))]">
        {activeTab === 'home' && (
          <HomeScreen entries={entries} onCheckIn={handleCheckIn} />
        )}
        {activeTab === 'journal' && <JournalScreen entries={entries} />}
        {activeTab === 'insights' && <InsightsScreen entries={entries} />}
        {activeTab === 'timeline' && <TimelineScreen entries={entries} />}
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
