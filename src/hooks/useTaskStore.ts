import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppState, Project, Task, TaskFilters, View } from '@/types';
import { loadState, saveState } from '@/lib/store';
import { sampleState } from '@/lib/sample';
import { createTask, DEFAULT_FILTERS, moveTask, patchTask, toggleComplete, toggleSubtask } from '@/lib/tasks';

export interface Store {
  state: AppState;
  view: View;
  selectedProjectId: string | null;
  filters: TaskFilters;
  setView: (v: View) => void;
  setSelectedProjectId: (id: string | null) => void;
  setFilters: (patch: Partial<TaskFilters>) => void;
  resetFilters: () => void;
  addTask: (draft: Omit<Task, 'id' | 'order' | 'createdAt' | 'updatedAt' | 'completedAt'>, explicitOrder?: number) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  toggleSub: (taskId: string, subtaskId: string) => void;
  move: (id: string, direction: -1 | 1, orderedIds: string[]) => void;
  addProject: (name: string, color: string) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  importState: (state: AppState) => void;
  restoreSample: () => void;
  clearAll: () => void;
  toast: string | null;
}

export function useTaskStore(): Store {
  const [state, setState] = useState<AppState>(() => loadState() ?? sampleState());
  const [view, setViewState] = useState<View>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    const firstRun = loadState() === null;
    if (firstRun) saveState(state);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    saveState(state);
  }, [state]);

  const setView = useCallback((v: View) => {
    setViewState(v);
    setFiltersState((f) => ({ ...f, query: '', due: 'all', priority: 'all', category: 'all' }));
  }, []);

  const setFilters = useCallback((patch: Partial<TaskFilters>) => setFiltersState((f) => ({ ...f, ...patch })), []);
  const resetFilters = useCallback(() => setFiltersState(DEFAULT_FILTERS), []);

  const addTask = useCallback((draft: Omit<Task, 'id' | 'order' | 'createdAt' | 'updatedAt' | 'completedAt'>, explicitOrder?: number): Task => {
    const task = createTask({ ...draft, order: explicitOrder ?? 0 });
    setState((s) => {
      const nextOrder = explicitOrder ?? (s.tasks.length ? Math.max(...s.tasks.map((t) => t.order)) + 1 : 0);
      return { ...s, tasks: [...s.tasks, { ...task, order: nextOrder }] };
    });
    return task;
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? patchTask(t, patch) : t)) }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
    flash('Task deleted');
  }, [flash]);

  const toggleTask = useCallback((id: string) => {
    setState((s) => ({ ...s, tasks: toggleComplete(s.tasks, id) }));
  }, []);

  const toggleSub = useCallback((taskId: string, subtaskId: string) => {
    setState((s) => ({ ...s, tasks: toggleSubtask(s.tasks, taskId, subtaskId) }));
  }, []);

  const move = useCallback((id: string, direction: -1 | 1, orderedIds: string[]) => {
    setState((s) => {
      const byId = new Map(s.tasks.map((t) => [t.id, t]));
      const ordered = orderedIds.map((oid) => byId.get(oid)).filter((t): t is Task => Boolean(t));
      const reordered = moveTask(ordered, id, direction);
      if (reordered === ordered) return s;
      const orderById = new Map(reordered.map((t, i) => [t.id, i]));
      return { ...s, tasks: s.tasks.map((t) => (orderById.has(t.id) ? patchTask(t, { order: orderById.get(t.id)! }) : t)) };
    });
  }, []);

  const addProject = useCallback((name: string, color: string): Project => {
    const project: Project = { id: `p-${Date.now().toString(36)}`, name, color, createdAt: new Date().toISOString() };
    setState((s) => ({ ...s, projects: [...s.projects, project] }));
    flash(`Project “${name}” created`);
    return project;
  }, [flash]);

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setState((s) => ({ ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch, id: p.id } : p)) }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      projects: s.projects.filter((p) => p.id !== id),
      tasks: s.tasks.map((t) => (t.projectId === id ? patchTask(t, { projectId: null }) : t)),
    }));
    flash('Project deleted — its tasks were kept in Inbox');
  }, [flash]);

  const importState = useCallback((next: AppState) => {
    setState(next);
    flash(`Imported ${next.tasks.length} tasks and ${next.projects.length} projects`);
  }, [flash]);

  const restoreSample = useCallback(() => {
    setState(sampleState());
    flash('Sample data restored');
  }, [flash]);

  const clearAll = useCallback(() => {
    setState({ version: 1, tasks: [], projects: [] });
    flash('All data cleared');
  }, [flash]);

  return useMemo(
    () => ({
      state, view, selectedProjectId, filters, setView, setSelectedProjectId, setFilters, resetFilters,
      addTask, updateTask, deleteTask, toggleTask, toggleSub, move,
      addProject, updateProject, deleteProject, importState, restoreSample, clearAll, toast,
    }),
    [state, view, selectedProjectId, filters, setView, setFilters, resetFilters, addTask, updateTask, deleteTask, toggleTask, toggleSub, move, addProject, updateProject, deleteProject, importState, restoreSample, clearAll, toast],
  );
}
