import type { DailyEntry } from '../types'
import { formatFullDate } from '../storage/entries'
import {
  generateSummary,
  getMoodEmoji,
  getMoodColor,
  getCardAccent,
} from '../journal/summaries'
import { HABIT_OPTIONS } from '../types'
import { PageHeader, EntryCard, EmptyState } from '../ui/components'

interface JournalScreenProps {
  entries: DailyEntry[]
}

export function JournalScreen({ entries }: JournalScreenProps) {
  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Journal"
        subtitle={`${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} logged 📔`}
      />

      {entries.length === 0 ? (
        <EmptyState
          emoji="🌸"
          title="Your journal is empty"
          message="Daily check-ins will appear here as beautiful mood cards."
        />
      ) : (
        <div className="space-y-4">
          {entries.map((entry, i) => (
            <EntryCard
              key={entry.id}
              summary={generateSummary(entry)}
              dateLabel={formatFullDate(entry.date)}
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
              delay={i * 60}
            />
          ))}
        </div>
      )}
    </div>
  )
}
