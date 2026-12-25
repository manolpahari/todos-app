import { describe, expect, it } from 'vitest';
import { addDays, addMonths, dateKey, isOverdue, nextDueDate, parseKey, relativeDueLabel } from './dates';

describe('dates', () => {
  it('parses local keys and rejects invalid ones', () => {
    expect(dateKey(parseKey('2026-12-25')!)).toBe('2026-12-25');
    expect(parseKey('2026-02-30')).toBeNull();
    expect(parseKey('nope')).toBeNull();
  });
  it('adds days across months', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-12-25', -1)).toBe('2026-12-24');
  });
  it('clamps month addition to month end', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
  });
  it('computes recurrence', () => {
    expect(nextDueDate('2026-12-25', 'daily')).toBe('2026-12-26');
    expect(nextDueDate('2026-12-25', 'weekly')).toBe('2027-01-01');
  });
  it('detects overdue and labels dates', () => {
    expect(isOverdue('2026-12-24', false, '2026-12-25')).toBe(true);
    expect(isOverdue('2026-12-24', true, '2026-12-25')).toBe(false);
    expect(relativeDueLabel('2026-12-25', false, '2026-12-25')).toBe('Today');
    expect(relativeDueLabel('2026-12-23', false, '2026-12-25')).toBe('Overdue by 2 days');
    expect(relativeDueLabel(null, false)).toBeNull();
  });
});
