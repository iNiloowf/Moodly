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
import { CATEGORY_ICONS } from '../ui/icons'

interface CheckInFlowProps {
  open: boolean
  onClose: () => void
  onSave: (entry: DailyEntry) => void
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

  const handleSave = () => {
    if (!canSave) return

    const entry: DailyEntry = {
      id: existingEntry?.id ?? crypto.randomUUID(),
      date: getTodayDate(),
      mood: draft.mood!,
      energy: draft.energy!,
      sleep: draft.sleep!,
      appetite: draft.appetite!,
      focus: draft.focus!,
      note: draft.note.trim() || undefined,
      habits: draft.habits,
      createdAt: new Date().toISOString(),
    }

    onSave(entry)
    setShowToast(true)
    setTimeout(() => {
      setShowToast(false)
      handleClose()
    }, 1200)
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
    }
  }, [open, resetDraft])

  return (
    <>
      <CheckInModal open={open} onClose={handleClose} onSave={handleSave} canSave={canSave}>
        <OptionPicker
          label="How's your mood?"
          icon={CATEGORY_ICONS.mood}
          options={MOOD_OPTIONS}
          value={draft.mood}
          onChange={(v) => setDraft((d) => ({ ...d, mood: v }))}
        />
        <OptionPicker
          label="Energy level"
          icon={CATEGORY_ICONS.energy}
          options={LEVEL_OPTIONS}
          value={draft.energy}
          onChange={(v) => setDraft((d) => ({ ...d, energy: v }))}
        />
        <OptionPicker
          label="Sleep quality"
          icon={CATEGORY_ICONS.sleep}
          options={SLEEP_OPTIONS}
          value={draft.sleep}
          onChange={(v) => setDraft((d) => ({ ...d, sleep: v }))}
        />
        <OptionPicker
          label="Appetite"
          icon={CATEGORY_ICONS.appetite}
          options={LEVEL_OPTIONS}
          value={draft.appetite}
          onChange={(v) => setDraft((d) => ({ ...d, appetite: v }))}
        />
        <OptionPicker
          label="Focus level"
          icon={CATEGORY_ICONS.focus}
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
      </CheckInModal>
      <SuccessToast show={showToast} message="Entry saved!" />
    </>
  )
}
