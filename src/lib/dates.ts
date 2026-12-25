const pad = (n: number) => String(n).padStart(2, '0');

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parse 'yyyy-mm-dd' as a local date (avoids UTC shift from Date parsing). */
export function parseKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) || dateKey(d) !== key ? null : d;
}

export function todayKey(now: Date = new Date()): string {
  return dateKey(now);
}

export function addDays(key: string, days: number): string | null {
  const d = parseKey(key);
  if (!d) return null;
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

export function addMonths(key: string, months: number): string | null {
  const d = parseKey(key);
  if (!d) return null;
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  // Clamp e.g. Jan 31 -> Feb 28/29 instead of spilling into March.
  if (d.getDate() !== day) d.setDate(0);
  return dateKey(d);
}

export function nextDueDate(key: string, recurrence: 'daily' | 'weekly' | 'monthly'): string | null {
  if (recurrence === 'daily') return addDays(key, 1);
  if (recurrence === 'weekly') return addDays(key, 7);
  return addMonths(key, 1);
}

export function isToday(key: string | null, today: string = todayKey()): boolean {
  return key !== null && key === today;
}

export function isOverdue(key: string | null, completed: boolean, today: string = todayKey()): boolean {
  return key !== null && !completed && key < today;
}

export function daysUntil(key: string, today: string = todayKey()): number | null {
  const a = parseKey(key);
  const b = parseKey(today);
  if (!a || !b) return null;
  return Math.round((a.getTime() - b.getTime()) / 86_400_000);
}

export function relativeDueLabel(key: string | null, completed: boolean, today: string = todayKey()): string | null {
  if (!key) return null;
  const diff = daysUntil(key, today);
  if (diff === null) return null;
  if (completed) return formatDue(key);
  if (diff < 0) return diff === -1 ? 'Overdue by 1 day' : `Overdue by ${-diff} days`;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff <= 6) return `In ${diff} days`;
  return formatDue(key);
}

export function formatDue(key: string): string {
  const d = parseKey(key);
  if (!d) return key;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
