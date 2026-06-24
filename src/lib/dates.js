const ISO = 'YYYY-MM-DD';

export function todayISO(timezone) {
  return formatISO(new Date(), timezone);
}

export function parseISO(dateStr, timezone) {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (timezone) {
    return new Date(Date.UTC(y, m - 1, d));
  }
  return new Date(y, m - 1, d);
}

export function formatISO(date, timezone) {
  const d = date instanceof Date ? date : new Date(date);
  const parts = timezone
    ? new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d)
    : null;

  if (parts) {
    const get = (type) => parts.find((p) => p.type === type)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }

  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(dateStr, days, timezone) {
  const d = parseISO(dateStr, timezone);
  d.setDate(d.getDate() + days);
  return formatISO(d, timezone);
}

export function getWeekday(dateStr, timezone) {
  const d = parseISO(dateStr, timezone);
  return d.getDay();
}

export function getStartOfWeek(dateStr, firstDayOfWeek, timezone) {
  const d = parseISO(dateStr, timezone);
  const day = d.getDay();
  const start = firstDayOfWeek === 'MONDAY' ? 1 : 0;
  let diff = day - start;
  if (diff < 0) diff += 7;
  d.setDate(d.getDate() - diff);
  return formatISO(d, timezone);
}

export function getDatesInRange(startStr, endStr, timezone) {
  const dates = [];
  let current = startStr;
  while (current <= endStr) {
    dates.push(current);
    current = addDaysISO(current, 1, timezone);
  }
  return dates;
}

export function getWeekDates(dateStr, firstDayOfWeek, timezone) {
  const start = getStartOfWeek(dateStr, firstDayOfWeek, timezone);
  const end = addDaysISO(start, 6, timezone);
  return getDatesInRange(start, end, timezone);
}

export function getLastNDays(n, timezone) {
  const today = todayISO(timezone);
  const start = addDaysISO(today, -(n - 1), timezone);
  return getDatesInRange(start, today, timezone);
}

export function isFuture(dateStr, timezone) {
  return dateStr > todayISO(timezone);
}

export function dayLabel(dateStr, timezone) {
  const d = parseISO(dateStr, timezone);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export { ISO };
