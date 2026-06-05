import type { DailyEntry } from '../types'
import { analyzeHabitCorrelations } from '../journal/summaries'
import {
  calculateWeeklyStats,
  generateInsights,
  scoreToPercent,
} from '../insights/engine'
import { PageHeader, StatBar, InsightCard, EmptyState } from '../ui/components'

interface InsightsScreenProps {
  entries: DailyEntry[]
}

export function InsightsScreen({ entries }: InsightsScreenProps) {
  const stats = calculateWeeklyStats(entries)
  const insights = generateInsights(entries)
  const habitCorrelations = analyzeHabitCorrelations(entries)

  const insightBaseDelay = 520
  const habitBaseDelay = insightBaseDelay + insights.length * 90 + 80

  return (
    <div>
      <PageHeader title="Insights" subtitle="Your weekly mood patterns 💡" />

      {entries.length === 0 ? (
        <EmptyState
          emoji="📊"
          title="No insights yet"
          message="Log a few days to unlock your weekly mood analysis."
        />
      ) : (
        <>
          <section
            className="animate-slide-up mb-6 rounded-3xl border border-lavender-100 bg-white/60 p-5 shadow-card"
            style={{ animationDelay: '0ms', animationFillMode: 'both' }}
          >
            <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">
              This week&apos;s averages
            </h2>
            <div className="space-y-4">
              <StatBar
                label="Mood"
                emoji="💭"
                score={stats.avgMood}
                maxScore={4}
                color="bg-gradient-to-r from-lavender-200 to-lavender-300"
                delay={120}
              />
              <StatBar
                label="Energy"
                emoji="⚡"
                score={stats.avgEnergy}
                maxScore={3}
                color="bg-gradient-to-r from-mint-200 to-mint-300"
                delay={200}
              />
              <StatBar
                label="Sleep"
                emoji="💤"
                score={stats.avgSleep}
                maxScore={3}
                color="bg-gradient-to-r from-blush-200 to-blush-300"
                delay={280}
              />
              <StatBar
                label="Focus"
                emoji="🎯"
                score={stats.avgFocus}
                maxScore={3}
                color="bg-gradient-to-r from-cream-200 to-lavender-200"
                delay={360}
              />
            </div>
            <p
              className="animate-slide-up mt-4 text-center text-xs font-semibold text-gray-400"
              style={{ animationDelay: '440ms', animationFillMode: 'both' }}
            >
              Based on {stats.entryCount} {stats.entryCount === 1 ? 'entry' : 'entries'} this week
            </p>
          </section>

          <section className="mb-6">
            <h2
              className="animate-slide-up mb-3 text-xs font-bold uppercase tracking-wider text-gray-400"
              style={{ animationDelay: `${insightBaseDelay - 40}ms`, animationFillMode: 'both' }}
            >
              Insights
            </h2>
            <div className="space-y-3">
              {insights.map((insight, i) => (
                <InsightCard
                  key={insight.id}
                  emoji={insight.emoji}
                  title={insight.title}
                  message={insight.message}
                  type={insight.type}
                  delay={insightBaseDelay + i * 90}
                />
              ))}
            </div>
          </section>

          {habitCorrelations.length > 0 && (
            <section>
              <h2
                className="animate-slide-up mb-3 text-xs font-bold uppercase tracking-wider text-gray-400"
                style={{ animationDelay: `${habitBaseDelay - 40}ms`, animationFillMode: 'both' }}
              >
                Habit correlations
              </h2>
              <div className="space-y-3">
                {habitCorrelations.map((h, i) => (
                  <div
                    key={h.habit}
                    className="animate-slide-up rounded-2xl border border-white bg-white/60 p-4 shadow-card"
                    style={{
                      animationDelay: `${habitBaseDelay + i * 80}ms`,
                      animationFillMode: 'both',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-gray-700">
                        {h.emoji} {h.label}
                      </span>
                      <span className="text-xs font-bold text-gray-400">
                        {h.count} days
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{h.insight}</p>
                    <div className="mt-2 flex gap-4 text-xs font-semibold text-gray-400">
                      <span>Mood {scoreToPercent(h.avgMood, 4)}%</span>
                      <span>Energy {scoreToPercent(h.avgEnergy, 3)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
