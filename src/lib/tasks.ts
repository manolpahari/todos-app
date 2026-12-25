import type { Priority, Recurrence, Subtask, Task, TaskFilters } from '@/types';
import { PRIORITY_LABEL } from '@/types';
import { addDays, isOverdue, isToday, nextDueDate, parseKey, todayKey } from './dates';

export const DEFAULT_FILTERS: TaskFilters = {
  query: '',
  priority: 'all',
  category: 'all',
  due: 'all',
  sort: 'manual',
};

export function createTask(input: Partial<Task> & { title: string }): Task {
  const now = new Date().toISOString();
  return {
    id: input.id ?? `t-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    completed: input.completed ?? false,
    priority: input.priority ?? 'medium',
    dueDate: input.dueDate ?? null,
    category: input.category?.trim() || 'Personal',
    projectId: input.projectId ?? null,
    recurrence: input.recurrence ?? 'none',
    subtasks: input.subtasks ?? [],
    order: input.order ?? 0,
    createdAt: input.createdAt ?? now,
    updatedAt: now,
    completedAt: input.completedAt ?? null,
  };
}

export function patchTask(task: Task, patch: Partial<Task>): Task {
  return { ...task, ...patch, id: task.id, createdAt: task.createdAt, updatedAt: new Date().toISOString() };
}

/** Completing a recurring task spawns the next occurrence and leaves the original completed. */
export function nextOccurrence(task: Task): Task | null {
  if (task.recurrence === 'none' || !task.dueDate) return null;
  const next = nextDueDate(task.dueDate, task.recurrence);
  if (!next) return null;
  return createTask({
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: next,
    category: task.category,
    projectId: task.projectId,
    recurrence: task.recurrence,
    order: task.order,
  });
}

export function toggleComplete(tasks: Task[], id: string): Task[] {
  const target = tasks.find((t) => t.id === id);
  if (!target) return tasks;
  const now = new Date().toISOString();
  if (!target.completed) {
    const completed = patchTask(target, { completed: true, completedAt: now });
    const next = nextOccurrence(target);
    return next ? [...tasks.map((t) => (t.id === id ? completed : t)), next] : tasks.map((t) => (t.id === id ? completed : t));
  }
  return tasks.map((t) => (t.id === id ? patchTask(t, { completed: false, completedAt: null }) : t));
}

export function toggleSubtask(tasks: Task[], taskId: string, subtaskId: string): Task[] {
  return tasks.map((t) => {
    if (t.id !== taskId) return t;
    return patchTask(t, {
      subtasks: t.subtasks.map((s) => (s.id === subtaskId ? { ...s, completed: !s.completed } : s)),
    });
  });
}

export function subtaskProgress(task: Task): { done: number; total: number } {
  return { done: task.subtasks.filter((s) => s.completed).length, total: task.subtasks.length };
}

export interface TaskDraft {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  category: string;
  projectId: string | null;
  recurrence: Recurrence;
  subtasks: Subtask[];
}

export const EMPTY_DRAFT: TaskDraft = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: null,
  category: 'Personal',
  projectId: null,
  recurrence: 'none',
  subtasks: [],
};

export function draftFromTask(task: Task): TaskDraft {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate,
    category: task.category,
    projectId: task.projectId,
    recurrence: task.recurrence,
    subtasks: task.subtasks.map((s) => ({ ...s })),
  };
}

export function validateDraft(d: TaskDraft): string | null {
  if (!d.title.trim()) return 'Title is required.';
  if (d.dueDate && !parseKey(d.dueDate)) return 'Due date is invalid.';
  if (!d.category.trim()) return 'Category is required.';
  return null;
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export function filterTasks(tasks: Task[], filters: TaskFilters, view: 'inbox' | 'today' | 'upcoming' | 'completed' | 'project' | 'all', projectId?: string, today: string = todayKey()): Task[] {
  let result = tasks;
  if (view === 'inbox') result = result.filter((t) => !t.completed);
  else if (view === 'today') result = result.filter((t) => isToday(t.dueDate, today));
  else if (view === 'upcoming') result = result.filter((t) => t.dueDate !== null && t.dueDate > today);
  else if (view === 'completed') result = result.filter((t) => t.completed);
  else if (view === 'project' && projectId) result = result.filter((t) => t.projectId === projectId && !t.completed);

  const q = filters.query.trim().toLowerCase();
  if (q) {
    result = result.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.subtasks.some((s) => s.title.toLowerCase().includes(q)),
    );
  }
  if (filters.priority !== 'all') result = result.filter((t) => t.priority === filters.priority);
  if (filters.category !== 'all') result = result.filter((t) => t.category === filters.category);
  if (filters.due === 'overdue') result = result.filter((t) => isOverdue(t.dueDate, t.completed, today));
  else if (filters.due === 'today') result = result.filter((t) => isToday(t.dueDate, today));
  else if (filters.due === 'week') result = result.filter((t) => t.dueDate !== null && t.dueDate >= today && t.dueDate <= (addDays(today, 7) ?? today));
  else if (filters.due === 'nodate') result = result.filter((t) => t.dueDate === null);

  switch (filters.sort) {
    case 'due':
      result = [...result].sort((a, b) => (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31'));
      break;
    case 'priority':
      result = [...result].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31'));
      break;
    case 'created':
      result = [...result].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case 'title':
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
      break;
    default:
      result = [...result].sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));
  }
  return result;
}

export interface Stats {
  total: number;
  active: number;
  completed: number;
  dueToday: number;
  overdue: number;
  upcoming: number;
  doneToday: number;
  completionRate: number; // 0–100
  byPriority: Record<Priority, number>;
  categories: string[];
}

export function computeStats(tasks: Task[], today: string = todayKey()): Stats {
  const completed = tasks.filter((t) => t.completed);
  const byPriority: Record<Priority, number> = { low: 0, medium: 0, high: 0 };
  for (const t of tasks) if (!t.completed) byPriority[t.priority] += 1;
  const categories = [...new Set(tasks.map((t) => t.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return {
    total: tasks.length,
    active: tasks.length - completed.length,
    completed: completed.length,
    dueToday: tasks.filter((t) => !t.completed && isToday(t.dueDate, today)).length,
    overdue: tasks.filter((t) => isOverdue(t.dueDate, t.completed, today)).length,
    upcoming: tasks.filter((t) => !t.completed && t.dueDate !== null && t.dueDate > today).length,
    doneToday: completed.filter((t) => t.completedAt && t.completedAt.slice(0, 10) === today).length,
    completionRate: tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0,
    byPriority,
    categories,
  };
}

export function priorityLabel(p: Priority): string {
  return PRIORITY_LABEL[p];
}

export function moveTask(tasks: Task[], id: string, direction: -1 | 1): Task[] {
  const idx = tasks.findIndex((t) => t.id === id);
  const swap = idx + direction;
  if (idx < 0 || swap < 0 || swap >= tasks.length) return tasks;
  const next = [...tasks];
  [next[idx], next[swap]] = [next[swap], next[idx]];
  return next.map((t, i) => patchTask(t, { order: i }));
}
