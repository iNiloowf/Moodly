import { useState, useCallback, useEffect } from 'react'
import type { DailyEntry, CheckInDraft, HabitTag } from '../types'
import {
  MOOD_OPTIONS,
  LEVEL_OPTIONS,
  SLEEP_OPTIONS,
  HABIT_OPTIONS,
} from '../types'
import { getTodayDate } from '../storage/entries'
import {
  CheckInModal,
  OptionPicker,
  HabitPickerFixed,
  SuccessToast,
} from '../ui/components'

interface CheckInFlowProps {
  open: boolean
  onClose: () => void
  onSave: (entry: DailyEntry) => Promise<void>
  existingEntry?: DailyEntry
}

const emptyDraft = (): CheckInDraft => ({
  mood: null,
  energy: null,
  sleep: null,
  appetite: null,
  focus: null,
  note: '',
  habits: [],
})

export function CheckInFlow({ open, onClose, onSave, existingEntry }: CheckInFlowProps) {
  const [draft, setDraft] = useState<CheckInDraft>(() =>
    existingEntry
      ? {
          mood: existingEntry.mood,
          energy: existingEntry.energy,
          sleep: existingEntry.sleep,
          appetite: existingEntry.appetite,
          focus: existingEntry.focus,
          note: existingEntry.note ?? '',
          habits: existingEntry.habits,
        }
      : emptyDraft(),
  )
  const [showToast, setShowToast] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const resetDraft = useCallback(() => {
    setDraft(
      existingEntry
        ? {
            mood: existingEntry.mood,
            energy: existingEntry.energy,
            sleep: existingEntry.sleep,
            appetite: existingEntry.appetite,
            focus: existingEntry.focus,
            note: existingEntry.note ?? '',
            habits: existingEntry.habits,
          }
        : emptyDraft(),
    )
  }, [existingEntry])

  const handleClose = () => {
    resetDraft()
    onClose()
  }

  const canSave =
    draft.mood !== null &&
    draft.energy !== null &&
    draft.sleep !== null &&
    draft.appetite !== null &&
    draft.focus !== null

  const handleSave = async () => {
    if (!canSave || saving) return

    const entry: DailyEntry = {
      id: existingEntry?.id ?? crypto.randomUUID(),
      date: existingEntry?.date ?? getTodayDate(),
      mood: draft.mood!,
      energy: draft.energy!,
      sleep: draft.sleep!,
      appetite: draft.appetite!,
      focus: draft.focus!,
      note: draft.note.trim() || undefined,
      habits: draft.habits,
      createdAt: existingEntry?.createdAt ?? new Date().toISOString(),
    }

    setSaveError('')
    setSaving(true)

    try {
      await onSave(entry)
      setShowToast(true)
      setTimeout(() => {
        setShowToast(false)
        handleClose()
      }, 1200)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save entry')
    } finally {
      setSaving(false)
    }
  }

  const toggleHabit = (habit: string) => {
    setDraft((d) => ({
      ...d,
      habits: d.habits.includes(habit as HabitTag)
        ? d.habits.filter((h) => h !== habit)
        : [...d.habits, habit as HabitTag],
    }))
  }

  useEffect(() => {
    if (open) {
      resetDraft()
      setSaveError('')
    }
  }, [open, resetDraft])

  const isEditing = Boolean(existingEntry)

  return (
    <>
      <CheckInModal
        open={open}
        onClose={handleClose}
        onSave={handleSave}
        canSave={canSave && !saving}
        title={isEditing ? 'Edit entry' : 'Quick Check-in'}
        subtitle={isEditing ? 'Update your day' : 'Under 10 seconds ✨'}
        saveLabel={isEditing ? 'Save changes 💾' : "Save today's entry 💾"}
      >
        <OptionPicker
          label="How's your mood?"
          emoji="💭"
          options={MOOD_OPTIONS}
          value={draft.mood}
          onChange={(v) => setDraft((d) => ({ ...d, mood: v }))}
        />
        <OptionPicker
          label="Energy level"
          emoji="⚡"
          options={LEVEL_OPTIONS}
          value={draft.energy}
          onChange={(v) => setDraft((d) => ({ ...d, energy: v }))}
        />
        <OptionPicker
          label="Sleep quality"
          emoji="💤"
          options={SLEEP_OPTIONS}
          value={draft.sleep}
          onChange={(v) => setDraft((d) => ({ ...d, sleep: v }))}
        />
        <OptionPicker
          label="Appetite"
          emoji="🍽️"
          options={LEVEL_OPTIONS}
          value={draft.appetite}
          onChange={(v) => setDraft((d) => ({ ...d, appetite: v }))}
        />
        <OptionPicker
          label="Focus level"
          emoji="🎯"
          options={LEVEL_OPTIONS}
          value={draft.focus}
          onChange={(v) => setDraft((d) => ({ ...d, focus: v }))}
        />
        <HabitPickerFixed
          options={HABIT_OPTIONS}
          selected={draft.habits}
          onToggle={toggleHabit}
        />
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">📝 Note (optional)</label>
          <textarea
            value={draft.note}
            onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
            placeholder="Anything on your mind..."
            rows={2}
            className="w-full resize-none rounded-2xl border-2 border-transparent bg-white/70 px-4 py-3 text-sm font-medium text-gray-700 placeholder:text-gray-300 focus:border-lavender-200 focus:outline-none"
          />
        </div>
        {saveError && (
          <p className="text-sm font-semibold text-blush-300">{saveError}</p>
        )}
      </CheckInModal>
      <SuccessToast
        show={showToast}
        message={isEditing ? 'Entry updated! 🌸' : 'Entry saved! 🌸'}
      />
    </>
  )
}
