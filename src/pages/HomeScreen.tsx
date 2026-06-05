import type { DailyEntry, User } from '../types'
import { formatDate, getTodayDate } from '../storage/entries'
import {
  generateSummary,
  getMoodEmoji,
  getMoodColor,
  getCardAccent,
} from '../journal/summaries'
import { HABIT_OPTIONS } from '../types'
import { AppIcon } from '../ui/MoodlyIcon'
import { ProfileAvatar } from '../ui/ProfileAvatar'
import {
  EntryCard,
  FloatingActionButton,
  EmptyState,
} from '../ui/components'

interface HomeScreenProps {
  entries: DailyEntry[]
  user: User
  onCheckIn: () => void
  onOpenProfile: () => void
}

export function HomeScreen({ entries, user, onCheckIn, onOpenProfile }: HomeScreenProps) {
  const todayEntry = entries.find((e) => e.date === getTodayDate())
  const recentEntries = entries.slice(0, 5)

  return (
    <div className="animate-fade-in">
      <header className="mb-6 flex items-start justify-between">
        <div className="flex items-start gap-3">
          <AppIcon size={44} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-800">Moodly</h1>
            <p className="mt-0.5 text-sm font-medium text-gray-400">
              Hi {user.name} 🌸
            </p>
            {user.goal && (
              <p className="mt-1 text-xs font-semibold text-lavender-400">
                🎯 {user.goal}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          {todayEntry ? (
            <span className="rounded-full bg-mint-100 px-3 py-1 text-xs font-bold text-mint-300">
              ✓ Checked in
            </span>
          ) : (
            <button
              onClick={onCheckIn}
              className="rounded-full bg-lavender-100 px-3 py-1.5 text-xs font-bold text-lavender-400 transition hover:bg-lavender-200"
            >
              Check in →
            </button>
          )}
          <button
            onClick={onOpenProfile}
            className="transition hover:scale-105 active:scale-95"
            aria-label="Open profile"
          >
            <ProfileAvatar name={user.name} avatar={user.avatar} size={36} />
          </button>
        </div>
      </header>

      {todayEntry && (
        <section className="mb-6">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
            Today
          </h2>
          <EntryCard
            summary={generateSummary(todayEntry)}
            dateLabel="Today"
            moodEmoji={getMoodEmoji(todayEntry.mood)}
            moodGradient={getMoodColor(todayEntry.mood)}
            borderColor={getCardAccent(todayEntry.mood)}
            energy={todayEntry.energy}
            sleep={todayEntry.sleep}
            habits={todayEntry.habits.map((h) => {
              const opt = HABIT_OPTIONS.find((o) => o.value === h)!
              return { emoji: opt.emoji, label: opt.label }
            })}
            note={todayEntry.note}
          />
        </section>
      )}

      {!todayEntry && (
        <button
          onClick={onCheckIn}
          className="mb-6 w-full animate-scale-in rounded-3xl border-2 border-dashed border-lavender-200 bg-white/50 p-8 text-center transition hover:border-lavender-300 hover:bg-white/80"
        >
          <span className="text-4xl">✨</span>
          <p className="mt-3 text-base font-extrabold text-gray-700">
            How are you feeling today?
          </p>
          <p className="mt-1 text-sm font-medium text-gray-400">
            Tap to log in under 10 seconds
          </p>
        </button>
      )}

      <section>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
          Recent
        </h2>
        {entries.filter((e) => e.date !== getTodayDate()).length === 0 ? (
          todayEntry ? (
            <p className="py-6 text-center text-sm font-medium text-gray-400">
              Your past days will show up here 📔
            </p>
          ) : (
            <EmptyState
              emoji="📔"
              title="No entries yet"
              message="Start your journaling journey with a quick check-in!"
            />
          )
        ) : (
          <div className="space-y-4">
            {recentEntries
              .filter((e) => e.date !== getTodayDate())
              .map((entry, i) => (
                <EntryCard
                  key={entry.id}
                  summary={generateSummary(entry)}
                  dateLabel={formatDate(entry.date)}
                  moodEmoji={getMoodEmoji(entry.mood)}
                  moodGradient={getMoodColor(entry.mood)}
                  borderColor={getCardAccent(entry.mood)}
                  energy={entry.energy}
                  sleep={entry.sleep}
                  habits={entry.habits.map((h) => {
                    const opt = HABIT_OPTIONS.find((o) => o.value === h)!
                    return { emoji: opt.emoji, label: opt.label }
                  })}
                  note={entry.note}
                  delay={i * 80}
                />
              ))}
          </div>
        )}
      </section>

      <FloatingActionButton onClick={onCheckIn} label="Quick check-in" />
    </div>
  )
}
