// Replace with your Trello Power-Up API key from https://trello.com/power-ups/admin
export const APP_KEY = 'f446fa5249f1b9414f794d1994762c62';
export const APP_NAME = 'Habits';

export const DEFAULT_HABIT = {
  enabled: true,
  identity: '',
  intention: '',
  minimumViable: '',
  scheduleType: 'daily',
  targetPerWeek: 5,
  specificDays: [1, 2, 3, 4, 5],
  graceDays: 1,
  firstDayOfWeek: 'MONDAY',
  commentFilter: '',
};

export const STORAGE_KEYS = {
  habit: 'habitsConfig',
  completions: 'habitsCompletions',
  useComments: 'habitsUseComments',
  notes: 'habitsNotes',
};
