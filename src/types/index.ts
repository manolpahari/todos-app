export type Priority = 'low' | 'medium' | 'high';
export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';
export type Theme = 'light' | 'dark' | 'system';
export type View = 'dashboard' | 'inbox' | 'today' | 'upcoming' | 'completed' | 'project' | 'settings';
export type SortKey = 'manual' | 'due' | 'priority' | 'created' | 'title';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null; // yyyy-mm-dd (local calendar date)
  category: string;
  projectId: string | null;
  recurrence: Recurrence;
  subtasks: Subtask[];
  order: number;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  completedAt: string | null; // ISO
}

export interface Project {
  id: string;
  name: string;
  color: string; // hex
  createdAt: string;
}

export interface TaskFilters {
  query: string;
  priority: Priority | 'all';
  category: string; // 'all' | category name
  due: 'all' | 'overdue' | 'today' | 'week' | 'nodate';
  sort: SortKey;
}

export interface AppState {
  version: 1;
  tasks: Task[];
  projects: Project[];
}

export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
export const PRIORITY_LABEL: Record<Priority, string> = { low: 'Low', medium: 'Medium', high: 'High' };
export const RECURRENCES: Recurrence[] = ['none', 'daily', 'weekly', 'monthly'];
export const RECURRENCE_LABEL: Record<Recurrence, string> = {
  none: 'No repeat',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};
export const PROJECT_COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#db2777'];
