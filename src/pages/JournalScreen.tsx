import { useMemo, useState } from 'react'
import type { DailyEntry } from '../types'
import {
  formatFullDate,
  formatDate,
  getTodayDate,
} from '../storage/entries'
import {
  generateSummary,
  getMoodEmoji,
  getMoodColor,
  getCardAccent,
} from '../journal/summaries'
import {
  getCalendarDays,
  formatMonthYear,
  toDateKey,
  WEEKDAY_LABELS,
} from '../journal/calendar'
import { HABIT_OPTIONS } from '../types'
import { PageHeader, EmptyState } from '../ui/components'

interface JournalScreenProps {
  entries: DailyEntry[]
  onEditEntry: (entry: DailyEntry) => void
}

const moodDotColor: Record<string, string> = {
  happy: 'bg-mint-300',
  normal: 'bg-cream-200 ring-1 ring-cream-200',
  low: 'bg-blush-300',
  stressed: 'bg-lavender-300',
}

export function JournalScreen({ entries, onEditEntry }: JournalScreenProps) {
  const today = getTodayDate()
  const todayDate = new Date()

  const [viewYear, setViewYear] = useState(todayDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth())
  const [selectedDate, setSelectedDate] = useState<string>(
    entries[0]?.date ?? today,
  )

  const entriesByDate = useMemo(
    () => new Map(entries.map((e) => [e.date, e])),
    [entries],
  )

  const calendarDays = useMemo(
    () => getCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth],
  )

  const selectedEntry = entriesByDate.get(selectedDate)

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(d.getFullYear())
    setViewMonth(d.getMonth())
  }

  if (entries.length === 0) {
    return (
      <div className="animate-fade-in">
        <PageHeader title="Journal" subtitle="Your daily writings 📔" />
        <EmptyState
          emoji="🌸"
          title="Your journal is empty"
          message="Log a check-in and your daily notes will appear on the calendar."
        />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Journal"
        subtitle={`${entries.length} ${entries.length === 1 ? 'day' : 'days'} logged 📔`}
      />

      <section className="mb-6 rounded-3xl border border-lavender-100 bg-white/70 p-4 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender-50 text-lg text-lavender-400 transition hover:bg-lavender-100"
            aria-label="Previous month"
          >
            ‹
          </button>
          <h2 className="text-sm font-extrabold text-gray-700">
            {formatMonthYear(viewYear, viewMonth)}
          </h2>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender-50 text-lg text-lavender-400 transition hover:bg-lavender-100"
            aria-label="Next month"
          >
            ›
          </button>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1">
          {WEEKDAY_LABELS.map((label) => (
            <div
              key={label}
              className="text-center text-[10px] font-bold uppercase tracking-wide text-gray-400"
            >
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, i) => {
            if (!day) {
              return <div key={`empty-${i}`} className="aspect-square" />
            }

            const dateKey = toDateKey(day)
            const entry = entriesByDate.get(dateKey)
            const isSelected = selectedDate === dateKey
            const isToday = dateKey === today

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => setSelectedDate(dateKey)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-bold transition-all ${
                  isSelected
                    ? 'bg-lavender-300 text-white shadow-soft scale-105'
                    : entry
                      ? 'bg-lavender-50 text-gray-700 hover:bg-lavender-100'
                      : 'text-gray-400 hover:bg-lavender-50/50'
                } ${isToday && !isSelected ? 'ring-2 ring-lavender-200' : ''}`}
              >
                {day.getDate()}
                {entry && (
                  <span
                    className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${
                      isSelected ? 'bg-white' : moodDotColor[entry.mood]
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            {selectedDate === today ? 'Today' : formatDate(selectedDate)}
          </h2>
          {selectedEntry && (
            <button
              type="button"
              onClick={() => onEditEntry(selectedEntry)}
              className="rounded-full bg-lavender-100 px-3 py-1 text-xs font-bold text-lavender-400 transition hover:bg-lavender-200"
            >
              Edit ✏️
            </button>
          )}
        </div>

        {selectedEntry ? (
          <DayJournalCard entry={selectedEntry} onEdit={() => onEditEntry(selectedEntry)} />
        ) : (
          <div className="rounded-3xl border border-dashed border-lavender-200 bg-white/40 p-8 text-center">
            <p className="text-sm font-medium text-gray-400">
              No entry for {formatFullDate(selectedDate)}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function DayJournalCard({
  entry,
  onEdit,
}: {
  entry: DailyEntry
  onEdit: () => void
}) {
  const habits = entry.habits.map((h) => {
    const opt = HABIT_OPTIONS.find((o) => o.value === h)!
    return { emoji: opt.emoji, label: opt.label }
  })

  return (
    <article
      className={`rounded-3xl border ${getCardAccent(entry.mood)} bg-gradient-to-br ${getMoodColor(entry.mood)} p-5 shadow-card`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-3xl">{getMoodEmoji(entry.mood)}</span>
        <button
          type="button"
          onClick={onEdit}
          className="text-xs font-bold text-lavender-400 underline-offset-2 hover:underline"
        >
          Edit entry
        </button>
      </div>

      <p className="mb-4 text-base font-bold leading-snug text-gray-700">
        {generateSummary(entry)}
      </p>

      {entry.note ? (
        <div className="mb-4 rounded-2xl bg-white/60 p-4">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Your note
          </p>
          <p className="text-sm leading-relaxed text-gray-600">&ldquo;{entry.note}&rdquo;</p>
        </div>
      ) : (
        <p className="mb-4 text-sm italic text-gray-400">No note for this day</p>
      )}

      <div className="flex flex-wrap gap-2 text-xs font-semibold text-gray-500">
        <span>⚡ {entry.energy}</span>
        <span>💤 {entry.sleep}</span>
        <span>🍽️ {entry.appetite}</span>
        <span>🎯 {entry.focus}</span>
      </div>

      {habits.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {habits.map((h) => (
            <span
              key={h.label}
              className="rounded-full bg-white/60 px-2.5 py-0.5 text-xs font-semibold text-gray-600"
            >
              {h.emoji} {h.label}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}
