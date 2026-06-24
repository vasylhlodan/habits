import { STORAGE_KEYS } from '../config.js';

export async function loadHabitData(t) {
  const shared = await t.get('card', 'shared');
  return {
    habit: shared[STORAGE_KEYS.habit] || null,
    completions: shared[STORAGE_KEYS.completions] || [],
    useComments: shared[STORAGE_KEYS.useComments] || false,
    notes: shared[STORAGE_KEYS.notes] || {},
  };
}

export async function saveHabit(t, habit) {
  return t.set('card', 'shared', STORAGE_KEYS.habit, habit);
}

export async function saveCompletions(t, completions) {
  return t.set('card', 'shared', STORAGE_KEYS.completions, completions);
}

export async function toggleCompletion(t, date, timezone) {
  const { completions } = await loadHabitData(t);
  const set = new Set(completions);
  if (set.has(date)) {
    set.delete(date);
  } else {
    set.add(date);
  }
  const updated = [...set].sort();
  await saveCompletions(t, updated);
  return updated;
}

export async function logToday(t, timezone) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const { completions } = await loadHabitData(t);
  if (completions.includes(today)) return completions;
  const updated = [...completions, today].sort();
  await saveCompletions(t, updated);
  return updated;
}

export function getTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
