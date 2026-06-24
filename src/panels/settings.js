import '../styles/settings.css';
import { APP_KEY, APP_NAME, DEFAULT_HABIT } from '../config.js';
import { loadHabitData, saveHabit, getTimezone } from '../lib/storage.js';

/* global TrelloPowerUp, Trello */

const t = TrelloPowerUp.iframe({ appKey: APP_KEY, appName: APP_NAME });

const DAY_NAMES = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_VALUES = [0, 1, 2, 3, 4, 5, 6];

const els = {
  enableScreen: document.getElementById('enable-screen'),
  settingsForm: document.getElementById('settings-form'),
  scheduleType: document.getElementById('schedule-type'),
  flexiblePanel: document.getElementById('flexible-panel'),
  specificPanel: document.getElementById('specific-panel'),
  dayChips: document.querySelectorAll('.day-chip'),
  identity: document.getElementById('identity'),
  intention: document.getElementById('intention'),
  minimumViable: document.getElementById('minimum-viable'),
  targetPerWeek: document.getElementById('target-per-week'),
  graceDays: document.getElementById('grace-days'),
  firstDayOfWeek: document.getElementById('first-day-of-week'),
  commentFilter: document.getElementById('comment-filter'),
  authBtn: document.getElementById('auth-btn'),
};

function showSettings(habit, useComments) {
  els.enableScreen.classList.add('hidden');
  els.settingsForm.classList.remove('hidden');

  els.identity.value = habit.identity || '';
  els.intention.value = habit.intention || '';
  els.minimumViable.value = habit.minimumViable || '';
  els.scheduleType.value = habit.scheduleType || 'daily';
  els.targetPerWeek.value = habit.targetPerWeek ?? 5;
  els.graceDays.value = habit.graceDays ?? 1;
  els.firstDayOfWeek.value = habit.firstDayOfWeek || 'MONDAY';
  els.commentFilter.value = habit.commentFilter || '';

  updateSchedulePanels();
  updateDayChips(habit.specificDays || [1, 2, 3, 4, 5]);

  if (useComments) {
    els.authBtn.classList.add('hidden');
    els.commentFilter.removeAttribute('disabled');
  }
}

function updateSchedulePanels() {
  const type = els.scheduleType.value;
  els.flexiblePanel.classList.toggle('visible', type === 'flexible');
  els.specificPanel.classList.toggle('visible', type === 'specific');
}

function updateDayChips(selected) {
  els.dayChips.forEach((chip) => {
    const day = Number(chip.dataset.day);
    chip.classList.toggle('active', selected.includes(day));
  });
}

function getSelectedDays() {
  return [...els.dayChips]
    .filter((chip) => chip.classList.contains('active'))
    .map((chip) => Number(chip.dataset.day));
}

function readForm() {
  return {
    enabled: true,
    identity: els.identity.value.trim(),
    intention: els.intention.value.trim(),
    minimumViable: els.minimumViable.value.trim(),
    scheduleType: els.scheduleType.value,
    targetPerWeek: Number(els.targetPerWeek.value),
    specificDays: getSelectedDays(),
    graceDays: Number(els.graceDays.value),
    firstDayOfWeek: els.firstDayOfWeek.value,
    commentFilter: els.commentFilter.value.trim(),
  };
}

function resize() {
  t.sizeTo(document.body);
}

t.render(() => {
  loadHabitData(t)
    .then(({ habit, useComments }) => {
      if (habit?.enabled) {
        showSettings(habit, useComments);
      }
    })
    .finally(resize);
});

els.scheduleType.addEventListener('change', () => {
  updateSchedulePanels();
  resize();
});

els.dayChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    chip.classList.toggle('active');
    resize();
  });
});

document.getElementById('enable-btn').addEventListener('click', () => {
  saveHabit(t, { ...DEFAULT_HABIT }).then(() => {
    showSettings(DEFAULT_HABIT, false);
    resize();
  });
});

document.getElementById('save-btn').addEventListener('click', () => {
  saveHabit(t, readForm())
    .then(() => t.closePopup())
    .catch(() => {});
});

document.getElementById('remove-btn').addEventListener('click', () => {
  t.set('card', 'shared', 'habitsConfig', null)
    .then(() => t.set('card', 'shared', 'habitsCompletions', []))
    .then(() => t.closePopup())
    .catch(() => {});
});

document.getElementById('how-to-btn').addEventListener('click', () => {
  t.modal({ url: './modal.html', height: 420, title: 'How Habits works' });
});

document.getElementById('how-to-enable-btn').addEventListener('click', () => {
  t.modal({ url: './modal.html', height: 420, title: 'How Habits works' });
});

function onAuthSuccess() {
  t.set('member', 'private', 'authToken', Trello.token());
  t.set('card', 'shared', 'habitsUseComments', true);
  els.authBtn.classList.add('hidden');
  els.commentFilter.removeAttribute('disabled');
}

els.authBtn.addEventListener('click', () => {
  t.get('member', 'private', 'authToken').then((token) => {
    if (token) {
      onAuthSuccess();
    } else {
      Trello.authorize({
        type: 'popup',
        name: APP_NAME,
        expiration: 'never',
        scope: { read: true, write: false },
        success: onAuthSuccess,
        error: () => {},
      });
    }
  });
});

export { DAY_NAMES, DAY_VALUES };
