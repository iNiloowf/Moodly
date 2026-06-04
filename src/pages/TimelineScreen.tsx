import type { DailyEntry } from '../types'
import { formatDate } from '../storage/entries'
import { generateSummary, getMoodIcon } from '../journal/summaries'
import { HABIT_OPTIONS } from '../types'
import { PageHeader, EmptyState } from '../ui/components'
import { MoodlyIcon } from '../ui/MoodlyIcon'

interface TimelineScreenProps {
  entries: DailyEntry[]
}

const moodDotColor: Record<string, string> = {
  happy: 'bg-mint-300',
  normal: 'bg-cream-200',
  low: 'bg-blush-300',
  stressed: 'bg-lavender-300',
}

export function TimelineScreen({ entries }: TimelineScreenProps) {
  const sorted = [...entries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  return (
    <div className="animate-fade-in">
      <PageHeader title="Timeline" subtitle="Your mood journey 📅" />

      {sorted.length === 0 ? (
        <EmptyState
          icon="sun"
          title="Timeline is empty"
          message="Your daily entries will appear here chronologically."
        />
      ) : (
        <div className="relative pl-8">
          <div className="absolute bottom-0 left-[15px] top-2 w-0.5 bg-gradient-to-b from-lavender-200 via-mint-200 to-blush-200" />

          {sorted.map((entry, i) => (
            <div
              key={entry.id}
              className="relative mb-6 animate-slide-up"
              style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
            >
              <div
                className={`absolute -left-8 top-4 h-4 w-4 rounded-full border-[3px] border-white shadow-soft ${moodDotColor[entry.mood]}`}
              />

              <div className="rounded-2xl border border-white bg-white/70 p-4 shadow-card transition active:scale-[0.98]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-400">
                    {formatDate(entry.date)}
                  </span>
                  <MoodlyIcon name={getMoodIcon(entry.mood)} size={28} className="rounded-lg" />
                </div>

                <p className="text-sm font-bold text-gray-700">
                  {generateSummary(entry)}
                </p>

                <div className="mt-2 flex flex-wrap gap-2 text-[10px] font-bold text-gray-400">
                  <span className="flex items-center gap-1"><MoodlyIcon name="drop" size={14} /> {entry.energy}</span>
                  <span className="flex items-center gap-1"><MoodlyIcon name="sleep" size={14} /> {entry.sleep}</span>
                  <span className="flex items-center gap-1"><MoodlyIcon name="drop" size={14} /> {entry.appetite}</span>
                  <span className="flex items-center gap-1"><MoodlyIcon name="sun" size={14} /> {entry.focus}</span>
                </div>

                {entry.habits.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {entry.habits.map((h) => {
                      const opt = HABIT_OPTIONS.find((o) => o.value === h)!
                      return (
                        <span key={h} className="text-xs">
                          {opt.emoji}
                        </span>
                      )
                    })}
                  </div>
                )}

                {entry.note && (
                  <p className="mt-2 text-xs italic text-gray-400">
                    &ldquo;{entry.note}&rdquo;
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
