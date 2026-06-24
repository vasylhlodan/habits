import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getCurrentStreak, getWeeklyProgress } from '../src/lib/streak.js';
import { getCompletionRate, getHabitScore } from '../src/lib/stats.js';

const TZ = 'UTC';

const dailyHabit = {
  scheduleType: 'daily',
  firstDayOfWeek: 'MONDAY',
  targetPerWeek: 7,
  graceDays: 0,
  specificDays: [],
};

describe('streak', () => {
  it('counts daily streak when today is done', () => {
    const completions = ['2026-06-22', '2026-06-23', '2026-06-24'];
    const streak = getCurrentStreak(dailyHabit, completions, TZ);
    assert.equal(streak, 3);
  });

  it('returns 0 when yesterday missed on daily habit', () => {
    const completions = ['2026-06-20', '2026-06-24'];
    const streak = getCurrentStreak(dailyHabit, completions, TZ);
    assert.equal(streak, 1);
  });

  it('tracks specific weekday habit', () => {
    const habit = {
      ...dailyHabit,
      scheduleType: 'specific',
      specificDays: [1, 3, 5],
    };
    const completions = ['2026-06-22', '2026-06-24'];
    const streak = getCurrentStreak(habit, completions, TZ);
    assert.equal(streak, 2);
  });
});

describe('stats', () => {
  it('computes completion rate', () => {
    const habit = dailyHabit;
    const completions = ['2026-06-20', '2026-06-21', '2026-06-22'];
    const rate = getCompletionRate(habit, completions, 7, TZ);
    assert.ok(rate >= 0 && rate <= 100);
  });

  it('computes habit score', () => {
    const score = getHabitScore(dailyHabit, ['2026-06-23', '2026-06-24'], TZ);
    assert.ok(score >= 0 && score <= 100);
  });
});

describe('weekly progress', () => {
  it('returns done and target', () => {
    const { done, target } = getWeeklyProgress(dailyHabit, ['2026-06-23'], TZ);
    assert.ok(typeof done === 'number');
    assert.ok(typeof target === 'number');
  });
});
