import type { ReactNode } from 'react'
import type { TabId } from '../types'

interface BottomNavProps {
  active: TabId
  onChange: (tab: TabId) => void
}

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'journal', label: 'Journal', icon: '📔' },
  { id: 'insights', label: 'Insights', icon: '💡' },
  { id: 'timeline', label: 'Timeline', icon: '📅' },
  { id: 'profile', label: 'Profile', icon: '👤' },
]

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-lavender-100/60 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-md items-center justify-around px-1 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {tabs.map((tab) => {
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 transition-all duration-300 ${
                isActive
                  ? 'scale-105 text-lavender-400'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <span className={`text-xl transition-transform duration-300 ${isActive ? 'animate-bounce-soft' : ''}`}>
                {tab.icon}
              </span>
              <span className={`text-[10px] font-semibold ${isActive ? 'text-lavender-400' : ''}`}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="mb-6 flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-800">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 text-sm font-medium text-gray-400">{subtitle}</p>
        )}
      </div>
      {action}
    </header>
  )
}

interface EntryCardProps {
  summary: string
  dateLabel: string
  moodEmoji: string
  moodGradient: string
  borderColor: string
  energy: string
  sleep: string
  habits: { emoji: string; label: string }[]
  note?: string
  delay?: number
  onClick?: () => void
}

export function EntryCard({
  summary,
  dateLabel,
  moodEmoji,
  moodGradient,
  borderColor,
  energy,
  sleep,
  habits,
  note,
  delay = 0,
  onClick,
}: EntryCardProps) {
  return (
    <article
      onClick={onClick}
      className={`animate-slide-up rounded-3xl border ${borderColor} bg-gradient-to-br ${moodGradient} p-5 shadow-card transition-transform duration-200 active:scale-[0.98] ${onClick ? 'cursor-pointer' : ''}`}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {dateLabel}
        </span>
        <span className="text-3xl">{moodEmoji}</span>
      </div>
      <p className="mb-4 text-base font-bold leading-snug text-gray-700">{summary}</p>
      <div className="mb-3 flex gap-3 text-xs font-semibold text-gray-500">
        <span>⚡ {energy}</span>
        <span>💤 {sleep}</span>
      </div>
      {habits.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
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
      {note && (
        <p className="mt-3 border-t border-white/50 pt-3 text-sm italic text-gray-500">
          &ldquo;{note}&rdquo;
        </p>
      )}
    </article>
  )
}

interface StatBarProps {
  label: string
  emoji: string
  score: number
  maxScore: number
  color: string
  delay?: number
}

export function StatBar({ label, emoji, score, maxScore, color, delay = 0 }: StatBarProps) {
  const pct = Math.round((score / maxScore) * 100)
  return (
    <div
      className="animate-slide-up space-y-2"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-gray-700">
          {emoji} {label}
        </span>
        <span className="text-xs font-bold text-gray-400">{pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/60">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

interface InsightCardProps {
  emoji: string
  title: string
  message: string
  type: 'positive' | 'warning' | 'neutral'
  delay?: number
}

const insightStyles = {
  positive: 'from-mint-50 to-mint-100 border-mint-200',
  warning: 'from-blush-50 to-blush-100 border-blush-200',
  neutral: 'from-lavender-50 to-lavender-100 border-lavender-200',
}

export function InsightCard({ emoji, title, message, type, delay = 0 }: InsightCardProps) {
  return (
    <div
      className={`animate-slide-up rounded-2xl border bg-gradient-to-br p-4 shadow-soft ${insightStyles[type]}`}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{emoji}</span>
        <div>
          <h3 className="font-bold text-gray-800">{title}</h3>
          <p className="mt-0.5 text-sm leading-relaxed text-gray-600">{message}</p>
        </div>
      </div>
    </div>
  )
}

interface OptionPickerProps<T extends string> {
  label: string
  emoji: string
  options: { value: T; emoji: string; label: string }[]
  value: T | null
  onChange: (value: T) => void
}

export function OptionPicker<T extends string>({
  label,
  emoji,
  options,
  value,
  onChange,
}: OptionPickerProps<T>) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-gray-700">
        {emoji} {label}
      </label>
      <div className="flex gap-2">
        {options.map((opt) => {
          const selected = value === opt.value
          return (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              className={`flex flex-1 flex-col items-center gap-1 rounded-2xl border-2 py-3 transition-all duration-200 ${
                selected
                  ? 'scale-105 border-lavender-300 bg-lavender-50 shadow-soft'
                  : 'border-transparent bg-white/70 hover:bg-white'
              }`}
            >
              <span className="text-2xl">{opt.emoji}</span>
              <span className={`text-[10px] font-bold ${selected ? 'text-lavender-400' : 'text-gray-400'}`}>
                {opt.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function HabitPickerFixed({
  options,
  selected,
  onToggle,
}: {
  options: { value: string; emoji: string; label: string }[]
  selected: string[]
  onToggle: (habit: string) => void
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-gray-700">🏷️ Today&apos;s activities</label>
      <div className="flex flex-wrap gap-2">
        {options.map((h) => {
          const isSelected = selected.includes(h.value)
          return (
            <button
              key={h.value}
              onClick={() => onToggle(h.value)}
              className={`rounded-full border-2 px-3.5 py-2 text-sm font-bold transition-all duration-200 ${
                isSelected
                  ? 'scale-105 border-lavender-300 bg-lavender-100 text-lavender-400 shadow-soft'
                  : 'border-transparent bg-white/70 text-gray-500 hover:bg-white'
              }`}
            >
              {h.emoji} {h.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface CheckInModalProps {
  open: boolean
  onClose: () => void
  onSave: () => void
  children: ReactNode
  canSave: boolean
  title?: string
  subtitle?: string
  saveLabel?: string
}

export function CheckInModal({
  open,
  onClose,
  onSave,
  children,
  canSave,
  title = 'Quick Check-in',
  subtitle = 'Under 10 seconds ✨',
  saveLabel = "Save today's entry 💾",
}: CheckInModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] animate-fade-in">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[92vh] max-w-md animate-slide-up overflow-y-auto rounded-t-[2rem] bg-gradient-to-b from-lavender-50 to-cream-50 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-gray-800">{title}</h2>
            <p className="text-xs font-medium text-gray-400">{subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-gray-400 shadow-card transition hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        <div className="space-y-5">{children}</div>
        <button
          onClick={onSave}
          disabled={!canSave}
          className={`mt-6 w-full rounded-2xl py-4 text-base font-extrabold transition-all duration-300 ${
            canSave
              ? 'bg-gradient-to-r from-lavender-300 to-lavender-400 text-white shadow-soft active:scale-[0.98]'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          }`}
        >
          {saveLabel}
        </button>
      </div>
    </div>
  )
}

export function FloatingActionButton({ onClick, label }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-lavender-300 to-lavender-400 text-2xl shadow-soft transition-all duration-300 hover:scale-110 active:scale-95"
      aria-label={label ?? 'Add check-in'}
    >
      ✏️
    </button>
  )
}

export function EmptyState({ emoji, title, message }: { emoji: string; title: string; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <span className="mb-4 text-5xl">{emoji}</span>
      <h3 className="text-lg font-extrabold text-gray-700">{title}</h3>
      <p className="mt-1 max-w-xs text-sm font-medium text-gray-400">{message}</p>
    </div>
  )
}

export function SuccessToast({ show, message }: { show: boolean; message: string }) {
  if (!show) return null
  return (
    <div className="fixed left-1/2 top-6 z-[200] -translate-x-1/2 animate-bounce-soft">
      <div className="rounded-full bg-white px-6 py-3 shadow-soft">
        <p className="text-sm font-bold text-gray-700">{message}</p>
      </div>
    </div>
  )
}
