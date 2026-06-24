import '../styles/habit-view.css';
import { APP_KEY, APP_NAME } from '../config.js';
import { todayISO, dayLabel, getWeekDates } from '../lib/dates.js';
import {
  getCurrentStreak,
  getStreakLabel,
  getWeeklyProgress,
  isScheduledDay,
} from '../lib/streak.js';
import { getHabitScore, getHeatmapData, getInsights } from '../lib/stats.js';
import {
  getTimezone,
  loadHabitData,
  saveCompletions,
  toggleCompletion,
  logToday,
} from '../lib/storage.js';

/* global TrelloPowerUp */

const t = TrelloPowerUp.iframe({ appKey: APP_KEY, appName: APP_NAME });
const timezone = getTimezone();

const root = document.getElementById('habit-root');

function renderProgressRing(pct) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return `
    <div class="progress-ring-wrap">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle class="progress-ring-bg" cx="36" cy="36" r="${r}" />
        <circle class="progress-ring-fill" cx="36" cy="36" r="${r}"
          stroke-dasharray="${c}" stroke-dashoffset="${offset}" />
      </svg>
      <div class="progress-ring-label">${pct}<span>score</span></div>
    </div>`;
}

function renderWeekRow(habit, completions) {
  const today = todayISO(timezone);
  const weekDates = getWeekDates(today, habit.firstDayOfWeek, timezone);
  const labels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return weekDates
    .map((date) => {
      const d = new Date(date + 'T12:00:00');
      const scheduled = isScheduledDay(date, habit, timezone);
      const done = completions.includes(date);
      const isToday = date === today;
      const classes = ['week-day-btn'];
      if (done) classes.push('done');
      if (isToday) classes.push('today');
      if (!scheduled) classes.push('not-scheduled');

      return `
        <div class="week-day">
          <button class="${classes.join(' ')}"
            data-date="${date}"
            ${scheduled ? '' : 'disabled'}
            title="${dayLabel(date, timezone)}">${d.getDate()}</button>
          <div class="week-day-label">${labels[d.getDay()]}</div>
        </div>`;
    })
    .join('');
}

function renderHeatmap(cells) {
  return cells
    .map((cell) => {
      if (cell.level === -1) {
        return `<button class="heatmap-cell skipped" disabled title="${cell.date}"></button>`;
      }
      const future = cell.date > todayISO(timezone);
      const cls = future ? 'future' : `level-${cell.done ? 4 : 0}`;
      return `<button class="heatmap-cell ${cls}"
        data-date="${cell.date}"
        ${future ? 'disabled' : ''}
        title="${cell.date}${cell.done ? ' ✓' : ''}"></button>`;
    })
    .join('');
}

function render(habit, completions) {
  const streak = getCurrentStreak(habit, completions, timezone);
  const streakLabel = getStreakLabel(habit);
  const score = getHabitScore(habit, completions, timezone);
  const { done, target } = getWeeklyProgress(habit, completions, timezone);
  const insights = getInsights(habit, completions, timezone);
  const heatmap = getHeatmapData(habit, completions, 12, timezone);
  const doneToday = completions.includes(todayISO(timezone));

  root.innerHTML = `
    <div class="habit-view">
      <div class="top-stats">
        ${renderProgressRing(score)}
        <div class="stats-col">
          <h2>Current streak</h2>
          <div class="streak-value">${streak}</div>
          <div class="streak-label">${streakLabel}</div>
          <div style="margin-top:8px">
            <span class="stat-pill">${done}/${target} this week</span>
            <span class="stat-pill success">${insights.rate30}% · 30 days</span>
          </div>
        </div>
      </div>

      ${habit.identity ? `<div class="identity-block"><strong>Identity</strong>${habit.identity}</div>` : ''}
      ${habit.intention ? `<div class="identity-block"><strong>When / then</strong>${habit.intention}</div>` : ''}

      <button class="btn btn-success quick-log" id="quick-log">
        ${doneToday ? '✓ Logged today' : 'Log today'}
      </button>

      <div class="week-row">${renderWeekRow(habit, completions)}</div>

      <div class="heatmap-section">
        <h3 class="heatmap-title">12-week consistency</h3>
        <div class="heatmap">${renderHeatmap(heatmap)}</div>
        <div class="heatmap-legend">
          Less
          <span style="background:var(--border)"></span>
          <span style="background:rgba(99,102,241,0.35)"></span>
          <span style="background:rgba(99,102,241,0.75)"></span>
          <span style="background:var(--accent)"></span>
          More
        </div>
      </div>

      <div class="insights">
        ${insights.messages.map((m) => `<div class="insight ${m.type}">${m.text}</div>`).join('')}
      </div>
    </div>`;

  document.getElementById('quick-log').addEventListener('click', async () => {
    if (doneToday) return;
    const updated = await logToday(t, timezone);
    render(habit, updated);
    t.sizeTo(document.body);
  });

  root.querySelectorAll('.week-day-btn:not([disabled])').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const updated = await toggleCompletion(t, btn.dataset.date, timezone);
      render(habit, updated);
      t.sizeTo(document.body);
    });
  });

  root.querySelectorAll('.heatmap-cell:not([disabled])').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const updated = await toggleCompletion(t, btn.dataset.date, timezone);
      render(habit, updated);
      t.sizeTo(document.body);
    });
  });
}

t.render(() => {
  loadHabitData(t)
    .then(({ habit, completions }) => {
      if (!habit?.enabled) {
        root.innerHTML = '<div class="empty-state">Enable Habits from the card menu to start tracking.</div>';
        return;
      }
      render(habit, completions);
    })
    .finally(() => t.sizeTo(document.body));
});
