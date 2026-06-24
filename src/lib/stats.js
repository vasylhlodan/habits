import { getLastNDays, todayISO } from './dates.js';
import { getWeeklyProgress, isScheduledDay } from './streak.js';

export function getCompletionRate(habit, completions, days, timezone) {
  const range = getLastNDays(days, timezone);
  const eligible = range.filter((d) => isScheduledDay(d, habit, timezone));
  if (eligible.length === 0) return 0;
  const done = eligible.filter((d) => completions.includes(d)).length;
  return Math.round((done / eligible.length) * 100);
}

export function getHabitScore(habit, completions, timezone) {
  const rate30 = getCompletionRate(habit, completions, 30, timezone);
  const rate7 = getCompletionRate(habit, completions, 7, timezone);
  const { done, target } = getWeeklyProgress(habit, completions, timezone);
  const weekBonus = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;
  return Math.round(rate30 * 0.5 + rate7 * 0.3 + weekBonus * 0.2);
}

export function getHeatmapData(habit, completions, weeks, timezone) {
  const days = weeks * 7;
  const range = getLastNDays(days, timezone);
  return range.map((date) => ({
    date,
    done: completions.includes(date),
    scheduled: isScheduledDay(date, habit, timezone),
    level: completions.includes(date) ? 4 : isScheduledDay(date, habit, timezone) ? 0 : -1,
  }));
}

export function getInsights(habit, completions, timezone) {
  const rate30 = getCompletionRate(habit, completions, 30, timezone);
  const { done, target } = getWeeklyProgress(habit, completions, timezone);
  const today = todayISO(timezone);
  const doneToday = completions.includes(today);

  const messages = [];

  if (rate30 >= 90) {
    messages.push({ type: 'success', text: 'Outstanding consistency — you are building real identity.' });
  } else if (rate30 >= 70) {
    messages.push({ type: 'success', text: 'Solid rhythm. Small wins compound.' });
  } else if (rate30 >= 40) {
    messages.push({ type: 'neutral', text: 'Focus on your minimum viable habit today.' });
  } else {
    messages.push({ type: 'tip', text: 'Start with 2 minutes. Showing up beats perfection.' });
  }

  if (!doneToday && isScheduledDay(today, habit, timezone)) {
    messages.push({ type: 'action', text: 'Today counts — log it when you are done.' });
  }

  if (habit.minimumViable) {
    messages.push({ type: 'tip', text: `Minimum: ${habit.minimumViable}` });
  }

  return { rate30, weekDone: done, weekTarget: target, messages, doneToday };
}
