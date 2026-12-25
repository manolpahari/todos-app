import { describe, expect, it } from 'vitest';
import { computeStats, createTask, DEFAULT_FILTERS, filterTasks, nextOccurrence, toggleComplete, validateDraft, EMPTY_DRAFT } from './tasks';

const t = (partial: Partial<Parameters<typeof createTask>[0]> & { title: string }) => createTask(partial);

describe('task logic', () => {
  it('filters and sorts', () => {
    const tasks = [
      t({ title: 'Beta', priority: 'low', dueDate: '2026-12-20', order: 0 }),
      t({ title: 'Alpha', priority: 'high', dueDate: '2026-12-25', order: 1 }),
      t({ title: 'Done one', completed: true, order: 2 }),
    ];
    expect(filterTasks(tasks, DEFAULT_FILTERS, 'inbox', undefined, '2026-12-25').map((x) => x.title)).toEqual(['Beta', 'Alpha']);
    expect(filterTasks(tasks, { ...DEFAULT_FILTERS, sort: 'priority' }, 'all', undefined, '2026-12-25').map((x) => x.title)).toEqual(['Alpha', 'Done one', 'Beta']);
    expect(filterTasks(tasks, { ...DEFAULT_FILTERS, query: 'alp' }, 'all')).toHaveLength(1);
    expect(filterTasks(tasks, DEFAULT_FILTERS, 'today', undefined, '2026-12-25').map((x) => x.title)).toEqual(['Alpha']);
  });

  it('detects overdue and stats', () => {
    const stats = computeStats([
      t({ title: 'late', dueDate: '2026-12-24' }),
      t({ title: 'done', completed: true, dueDate: '2026-12-24' }),
    ], '2026-12-25');
    expect(stats.overdue).toBe(1);
    expect(stats.completionRate).toBe(50);
    expect(stats.byPriority.medium).toBe(1);
  });

  it('spawns next occurrence when completing recurring tasks', () => {
    const task = t({ title: 'Daily', recurrence: 'daily', dueDate: '2026-12-25' });
    const after = toggleComplete([task], task.id);
    expect(after).toHaveLength(2);
    expect(after.find((x) => x.id === task.id)?.completed).toBe(true);
    expect(after.find((x) => x.id !== task.id)?.dueDate).toBe('2026-12-26');
    expect(nextOccurrence(t({ title: 'Once', recurrence: 'none', dueDate: '2026-12-25' }))).toBeNull();
  });

  it('reopens completed tasks', () => {
    const task = t({ title: 'X', completed: true, completedAt: new Date().toISOString() });
    const [reopened] = toggleComplete([task], task.id);
    expect(reopened.completed).toBe(false);
    expect(reopened.completedAt).toBeNull();
  });

  it('validates drafts', () => {
    expect(validateDraft(EMPTY_DRAFT)).toBe('Title is required.');
    expect(validateDraft({ ...EMPTY_DRAFT, title: 'ok', dueDate: 'bad' })).toBe('Due date is invalid.');
    expect(validateDraft({ ...EMPTY_DRAFT, title: 'ok' })).toBeNull();
  });
});
