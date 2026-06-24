// Replace with your Trello Power-Up API key from https://trello.com/power-ups/admin
export const APP_KEY = 'YOUR_TRELLO_APP_KEY';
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
