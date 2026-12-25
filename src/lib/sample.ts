import type { AppState, Project, Task } from '@/types';
import { addDays, todayKey } from './dates';
import { createTask } from './tasks';

export function sampleState(): AppState {
  const today = todayKey();
  const now = new Date().toISOString();
  const mkProject = (name: string, color: string): Project => ({ id: `p-${name.toLowerCase().replace(/\s+/g, '-')}`, name, color, createdAt: now });
  const work = mkProject('Work', '#2563eb');
  const personal = mkProject('Personal', '#059669');
  const home = mkProject('Home', '#d97706');

  const mk = (partial: Parameters<typeof createTask>[0], order: number): Task => createTask({ ...partial, order });
  const tasks: Task[] = [
    mk({ title: 'Review quarterly report', description: 'Check figures against finance, leave comments in the doc.', priority: 'high', dueDate: today, category: 'Work', projectId: work.id, subtasks: [
      { id: 's1', title: 'Read draft', completed: true },
      { id: 's2', title: 'Verify numbers', completed: false },
      { id: 's3', title: 'Send feedback', completed: false },
    ] }, 0),
    mk({ title: 'Morning standup write-up', priority: 'medium', dueDate: today, category: 'Work', projectId: work.id }, 1),
    mk({ title: 'Water the plants', priority: 'low', dueDate: today, category: 'Home', projectId: home.id, recurrence: 'daily' }, 2),
    mk({ title: 'Book dentist appointment', priority: 'medium', dueDate: addDays(today, 2)!, category: 'Health', projectId: personal.id }, 3),
    mk({ title: 'Prepare presentation slides', priority: 'high', dueDate: addDays(today, 4)!, category: 'Work', projectId: work.id }, 4),
    mk({ title: 'Plan weekend trip', priority: 'low', dueDate: addDays(today, 6)!, category: 'Personal', projectId: personal.id }, 5),
    mk({ title: 'Clean the kitchen', priority: 'medium', dueDate: addDays(today, -1)!, category: 'Home', projectId: home.id }, 6),
    mk({ title: 'Read 20 pages', priority: 'low', dueDate: null, category: 'Personal', projectId: personal.id, recurrence: 'daily' }, 7),
    mk({ title: 'Send invoice to client', priority: 'high', dueDate: addDays(today, -3)!, category: 'Work', projectId: work.id, completed: true, completedAt: now }, 8),
  ];
  return { version: 1, tasks, projects: [work, personal, home] };
}
