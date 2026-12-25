import type { AppState, Priority, Project, Recurrence, Subtask, Task } from '@/types';
import { parseKey } from './dates';

export const STORAGE_KEY = 'taskflow:state:v1';
export const THEME_KEY = 'taskflow:theme';

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === 'string';
const isPriority = (v: unknown): v is Priority => v === 'low' || v === 'medium' || v === 'high';
const isRecurrence = (v: unknown): v is Recurrence => v === 'none' || v === 'daily' || v === 'weekly' || v === 'monthly';

function parseSubtasks(v: unknown): Subtask[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((s): s is Record<string, unknown> & { id: string; title: string } => isRecord(s) && isString(s.id) && isString(s.title))
    .map((s) => ({ id: s.id, title: s.title, completed: s.completed === true }));
}

function parseTask(v: unknown): Task | null {
  if (!isRecord(v) || !isString(v.id) || !isString(v.title) || v.title.trim() === '') return null;
  if (!isPriority(v.priority) || !isRecurrence(v.recurrence)) return null;
  if (v.dueDate !== null && !isString(v.dueDate)) return null;
  if (isString(v.dueDate) && !parseKey(v.dueDate)) return null;
  return {
    id: v.id,
    title: v.title.trim(),
    description: isString(v.description) ? v.description : '',
    completed: v.completed === true,
    priority: v.priority,
    dueDate: isString(v.dueDate) ? v.dueDate : null,
    category: isString(v.category) && v.category.trim() ? v.category.trim() : 'Personal',
    projectId: isString(v.projectId) ? v.projectId : null,
    recurrence: v.recurrence,
    subtasks: parseSubtasks(v.subtasks),
    order: typeof v.order === 'number' && Number.isFinite(v.order) ? v.order : 0,
    createdAt: isString(v.createdAt) ? v.createdAt : new Date().toISOString(),
    updatedAt: isString(v.updatedAt) ? v.updatedAt : new Date().toISOString(),
    completedAt: isString(v.completedAt) ? v.completedAt : null,
  };
}

function parseProject(v: unknown): Project | null {
  if (!isRecord(v) || !isString(v.id) || !isString(v.name) || !v.name.trim()) return null;
  return {
    id: v.id,
    name: v.name.trim(),
    color: isString(v.color) ? v.color : '#2563eb',
    createdAt: isString(v.createdAt) ? v.createdAt : new Date().toISOString(),
  };
}

export function parseState(raw: string): AppState | null {
  try {
    const data: unknown = JSON.parse(raw);
    return parseUnknownState(data);
  } catch {
    return null;
  }
}

export function parseUnknownState(data: unknown): AppState | null {
  if (!isRecord(data) || !Array.isArray(data.tasks) || !Array.isArray(data.projects)) return null;
  const projects = data.projects.map(parseProject).filter((p): p is Project => p !== null);
  const projectIds = new Set(projects.map((p) => p.id));
  const tasks = data.tasks
    .map(parseTask)
    .filter((t): t is Task => t !== null)
    .map((t) => (t.projectId && !projectIds.has(t.projectId) ? { ...t, projectId: null } : t));
  return { version: 1, tasks, projects };
}

export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? parseState(raw) : null;
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full / unavailable: app keeps working in memory.
  }
}

export function exportData(state: AppState): string {
  return JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
}

/** Returns parsed state or throws an Error with a user-facing message. */
export function parseImport(text: string): AppState {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('File is not valid JSON.');
  }
  // Accept either the full envelope or a bare { tasks, projects } object.
  const state = parseUnknownState(data);
  if (!state) throw new Error('File does not contain valid TaskFlow tasks and projects.');
  return state;
}
