import './styles/shared.css';
import { APP_KEY, APP_NAME, STORAGE_KEYS } from './config.js';
import { getCurrentStreak, getStreakLabel, getWeeklyProgress, isDoneToday, isScheduledToday } from './lib/streak.js';
import { getHabitScore, getCompletionRate } from './lib/stats.js';
import { getTimezone, loadHabitData, logToday } from './lib/storage.js';

/* global TrelloPowerUp */

window.Promise = TrelloPowerUp.Promise;

const timezone = getTimezone();
const iconUrl = new URL('./img/icon.svg', window.location.href).href;

async function fetchCommentCompletions(t, habit, existing) {
  const token = await t.get('member', 'private', 'authToken');
  if (!token) return existing;

  const cardId = t.getContext().card;
  try {
    const res = await fetch(
      `https://api.trello.com/1/cards/${cardId}/actions?filter=commentCard&key=${APP_KEY}&token=${token}`,
    );
    const actions = await res.json();
    const filter = (habit.commentFilter || '').toUpperCase();
    const fromComments = new Set(existing);

    actions.forEach((action) => {
      const text = (action.data?.text || '').toUpperCase();
      if (!filter || text.includes(filter)) {
        const date = new Intl.DateTimeFormat('en-CA', {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(new Date(action.date));
        fromComments.add(date);
      }
    });

    return [...fromComments].sort();
  } catch (err) {
    console.warn('Comment sync failed', err);
    await t.set('member', 'private', 'authToken', null);
    await t.set('card', 'shared', STORAGE_KEYS.useComments, false);
    return existing;
  }
}

async function getEnrichedData(t) {
  const data = await loadHabitData(t);
  if (!data.habit?.enabled) return null;

  let completions = data.completions;
  if (data.useComments) {
    completions = await fetchCommentCompletions(t, data.habit, completions);
  }

  return { ...data, completions };
}

function badgeColor(habit, completions) {
  const rate = getCompletionRate(habit, completions, 7, timezone);
  if (isDoneToday(completions, timezone)) return 'green';
  if (rate >= 70) return 'yellow';
  if (isScheduledToday(habit, timezone)) return 'red';
  return 'light-grey';
}

TrelloPowerUp.initialize(
  {
    'card-badges'(t) {
      return getEnrichedData(t).then((data) => {
        if (!data) return [];

        const streak = getCurrentStreak(data.habit, data.completions, timezone);
        const label = getStreakLabel(data.habit);
        const score = getHabitScore(data.habit, data.completions, timezone);
        const done = isDoneToday(data.completions, timezone);

        const badges = [
          {
            text: done ? `✓ ${streak} ${label}` : `${streak} ${label}`,
            color: badgeColor(data.habit, data.completions),
          },
          {
            text: `${score}% score`,
            color: score >= 80 ? 'green' : score >= 50 ? 'blue' : 'light-grey',
          },
        ];

        return badges;
      });
    },

    'board-buttons'(t) {
      return [
        {
          icon: iconUrl,
          text: 'Habits',
          callback(tInner) {
            return tInner.alert({
              message:
                'Open any card, then click "Habits" in the card sidebar to enable tracking on that card.',
            });
          },
        },
      ];
    },

    'card-buttons'(t, opts) {
      const canWrite = opts.context.permissions.board === 'write';

      return getEnrichedData(t).then((data) => {
        const buttons = [];

        if (canWrite && data?.habit?.enabled) {
          const done = isDoneToday(data.completions, timezone);
          buttons.push({
            icon: iconUrl,
            text: done ? 'Done today' : 'Log today',
            callback(tInner) {
              if (done) {
                return tInner.popup({
                  title: 'Habits',
                  url: './settings.html',
                  height: 520,
                });
              }
              return logToday(tInner, timezone).then(() =>
                tInner.alert({ message: 'Logged for today. Keep the momentum.' }),
              );
            },
          });
        }

        buttons.push({
          icon: iconUrl,
          text: 'Habits',
          callback(tInner) {
            return tInner.popup({
              title: data?.habit?.enabled ? 'Habit settings' : 'Enable Habits',
              url: './settings.html',
              height: canWrite ? 520 : 480,
            });
          },
        });

        return buttons;
      });
    },

    'card-back-section'(t) {
      return getEnrichedData(t).then((data) => {
        if (!data?.habit?.enabled) return null;

        return {
          title: 'Habits',
          icon: iconUrl,
          content: {
            type: 'iframe',
            url: t.signUrl('./habit-view.html'),
            height: 480,
          },
        };
      });
    },

    'card-detail-badges'(t) {
      return getEnrichedData(t).then((data) => {
        if (!data) return [];

        const { done, target } = getWeeklyProgress(data.habit, data.completions, timezone);
        const pct = target > 0 ? Math.round((done / target) * 100) : 0;

        return [
          {
            title: 'Weekly progress',
            text: `${done}/${target} this week (${pct}%)`,
            color: pct >= 100 ? 'green' : pct >= 60 ? 'blue' : 'light-grey',
          },
        ];
      });
    },
  },
  { appKey: APP_KEY, appName: APP_NAME },
);
