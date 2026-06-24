import {
  addDaysISO,
  getWeekDates,
  todayISO,
} from './dates.js';

function isScheduledDay(dateStr, habit, timezone) {
  if (habit.scheduleType === 'daily') return true;
  if (habit.scheduleType === 'flexible') return true;
  if (habit.scheduleType === 'specific') {
    const d = new Date(dateStr + 'T12:00:00');
    const weekday = d.getDay();
    return (habit.specificDays || []).includes(weekday);
  }
  return true;
}

function weekMeetsTarget(completions, weekDates, target, graceDays, today) {
  const pastDates = weekDates.filter((d) => d <= today);
  const done = pastDates.filter((d) => completions.includes(d)).length;
  const required = Math.min(target, pastDates.length);
  const allowedMisses = graceDays ?? 0;
  return done >= Math.max(0, required - allowedMisses);
}

export function getCurrentStreak(habit, completions, timezone) {
  const today = todayISO(timezone);
  const set = new Set(completions.filter((d) => d <= today));

  if (habit.scheduleType === 'daily') {
    let streak = 0;
    let cursor = set.has(today) ? today : addDaysISO(today, -1, timezone);
    if (!set.has(cursor) && !set.has(today)) return 0;
    while (set.has(cursor)) {
      streak += 1;
      cursor = addDaysISO(cursor, -1, timezone);
    }
    return streak;
  }

  if (habit.scheduleType === 'specific') {
    const scheduled = [];
    let cursor = today;
    for (let i = 0; i < 400; i += 1) {
      if (isScheduledDay(cursor, habit, timezone)) scheduled.push(cursor);
      cursor = addDaysISO(cursor, -1, timezone);
    }

    let streak = 0;
    for (const date of scheduled) {
      if (set.has(date)) {
        streak += 1;
      } else if (date === today) {
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  // flexible: consecutive weeks hitting weekly target
  const target = habit.targetPerWeek ?? 5;
  const grace = habit.graceDays ?? 1;
  let weekStreak = 0;
  let anchor = today;

  for (let w = 0; w < 52; w += 1) {
    const weekDates = getWeekDates(anchor, habit.firstDayOfWeek, timezone);
    const weekStart = weekDates[0];

    if (weekMeetsTarget(set, weekDates, target, grace, today)) {
      weekStreak += 1;
      anchor = addDaysISO(weekStart, -1, timezone);
    } else if (w === 0 && weekDates.includes(today) && !set.has(today)) {
      anchor = addDaysISO(weekStart, -1, timezone);
    } else {
      break;
    }
  }

  return weekStreak;
}

export function getWeeklyProgress(habit, completions, timezone) {
  const today = todayISO(timezone);
  const weekDates = getWeekDates(today, habit.firstDayOfWeek, timezone);
  const pastDates = weekDates.filter((d) => d <= today);
  const done = pastDates.filter((d) => completions.includes(d)).length;

  let target;
  if (habit.scheduleType === 'daily') {
    target = pastDates.length;
  } else if (habit.scheduleType === 'specific') {
    target = pastDates.filter((d) => isScheduledDay(d, habit, timezone)).length;
  } else {
    target = Math.min(habit.targetPerWeek ?? 5, 7);
  }

  return { done, target, weekDates, pastDates };
}

export function isDoneToday(completions, timezone) {
  return completions.includes(todayISO(timezone));
}

export function isScheduledToday(habit, timezone) {
  return isScheduledDay(todayISO(timezone), habit, timezone);
}

export function getStreakLabel(habit) {
  if (habit.scheduleType === 'flexible') return 'week streak';
  return 'day streak';
}

export { isScheduledDay };
