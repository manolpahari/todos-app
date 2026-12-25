import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ListChecks, Menu, Moon, Plus, Sun } from 'lucide-react';
import type { Task, View } from '@/types';
import type { TaskDraft } from '@/lib/tasks';
import { PROJECT_COLORS } from '@/types';
import { useTaskStore } from '@/hooks/useTaskStore';
import { useTheme } from '@/hooks/useTheme';
import { computeStats, filterTasks, validateDraft } from '@/lib/tasks';
import { Sidebar } from '@/components/layout/Sidebar';
import { TaskView } from '@/views/TaskView';
import { Dashboard } from '@/views/Dashboard';
import { Settings } from '@/views/Settings';
import { TaskForm } from '@/components/tasks/TaskForm';
import { Button, IconButton, Input } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

const TITLES: Record<Exclude<View, 'dashboard' | 'settings'>, { title: string; subtitle: string; empty: string }> = {
  inbox: { title: 'Inbox', subtitle: 'All active tasks', empty: 'Inbox is clear.' },
  today: { title: 'Today', subtitle: 'Tasks due today', empty: 'Nothing due today.' },
  upcoming: { title: 'Upcoming', subtitle: 'Future scheduled tasks', empty: 'No upcoming tasks.' },
  completed: { title: 'Completed', subtitle: 'Finished tasks', empty: 'No completed tasks yet.' },
  project: { title: 'Project', subtitle: 'Tasks in this project', empty: 'No active tasks in this project.' },
};

function ProjectDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (name: string, color: string) => void }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="New project" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form
        className="w-full max-w-sm rounded-t-2xl border bg-card p-5 shadow-xl sm:rounded-2xl"
        onSubmit={(e) => { e.preventDefault(); if (name.trim()) { onSubmit(name.trim(), color); onClose(); } }}
      >
        <h2 className="text-base font-semibold">New project</h2>
        <div className="mt-4 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-[13px] font-medium text-muted-foreground">Name</span>
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Side project" />
          </label>
          <div>
            <span className="mb-2 block text-[13px] font-medium text-muted-foreground">Color</span>
            <div className="flex gap-2" role="radiogroup" aria-label="Project color">
              {PROJECT_COLORS.map((c) => (
                <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={`Color ${c}`} onClick={() => setColor(c)}
                  className="h-8 w-8 rounded-full border-2" style={{ backgroundColor: c, borderColor: color === c ? 'var(--foreground)' : 'transparent' }} />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!name.trim()}>Create project</Button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const store = useTaskStore();
  const [theme, setTheme] = useTheme();
  const [editing, setEditing] = useState<Task | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [showProject, setShowProject] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const quickAddRef = useRef<HTMLInputElement>(null);
  const categories = useMemo(() => [...new Set(store.state.tasks.map((t) => t.category))].sort(), [store.state.tasks]);

  const navigate = useCallback((view: View, projectId?: string) => {
    store.setView(view);
    if (view === 'project') store.setSelectedProjectId(projectId ?? null);
    setMobileNav(false);
  }, [store]);

  const quickAdd = useCallback((title: string) => {
    store.addTask({ title, description: '', completed: false, priority: 'medium', dueDate: null, category: 'Personal', projectId: store.view === 'project' ? store.selectedProjectId : null, recurrence: 'none', subtasks: [] });
  }, [store]);

  const saveDraft = useCallback((draft: TaskDraft, id?: string) => {
    const err = validateDraft(draft);
    if (err) return;
    if (id) {
      store.updateTask(id, { title: draft.title.trim(), description: draft.description, priority: draft.priority, dueDate: draft.dueDate, category: draft.category.trim(), projectId: draft.projectId, recurrence: draft.recurrence, subtasks: draft.subtasks });
    } else {
      store.addTask({ title: draft.title.trim(), description: draft.description, completed: false, priority: draft.priority, dueDate: draft.dueDate, category: draft.category.trim(), projectId: draft.projectId, recurrence: draft.recurrence, subtasks: draft.subtasks });
    }
    setEditing(null);
    setShowNew(false);
  }, [store]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable;
      if (typing) return;
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); quickAddRef.current?.focus(); }
      if (e.key === '/') { e.preventDefault(); document.querySelector<HTMLInputElement>('input[type="search"]')?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const stats = computeStats(store.state.tasks);
  const selectedProject = store.state.projects.find((p) => p.id === store.selectedProjectId);
  const meta = TITLES[store.view as keyof typeof TITLES];
  const viewTitle = store.view === 'project' ? selectedProject?.name ?? 'Project' : meta?.title;

  return (
    <div className="min-h-dvh lg:flex">
      {mobileNav && (
        <div className="fixed inset-0 z-40 bg-black/45 lg:hidden" onClick={() => setMobileNav(false)} aria-hidden />
      )}
      <div className={cn('fixed inset-y-0 left-0 z-50 transition-transform lg:static lg:z-auto lg:translate-x-0', mobileNav ? 'translate-x-0' : '-translate-x-full')}>
        <Sidebar view={store.view} selectedProjectId={store.selectedProjectId} tasks={store.state.tasks} projects={store.state.projects}
          onNavigate={navigate} onNewProject={() => setShowProject(true)} onClose={() => setMobileNav(false)} />
      </div>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6">
        <header className="mb-6 flex items-center gap-2">
          <IconButton aria-label="Open navigation" className="lg:hidden" onClick={() => setMobileNav(true)}><Menu className="h-5 w-5" /></IconButton>
          <span className="flex items-center gap-2 text-base font-semibold"><ListChecks className="h-5 w-5 text-primary" /> TaskFlow</span>
          <span className="hidden text-sm text-muted-foreground sm:inline">{stats.active} active · {stats.completed} done</span>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={() => setShowNew(true)}><Plus className="h-4 w-4" /> New task</Button>
            <IconButton aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </IconButton>
          </div>
        </header>

        {store.view === 'dashboard' && (
          <Dashboard tasks={store.state.tasks} projects={store.state.projects} onNavigate={navigate}
            onToggle={store.toggleTask} onEdit={setEditing} onDelete={store.deleteTask} onToggleSubtask={store.toggleSub} />
        )}

        {store.view !== 'dashboard' && store.view !== 'settings' && meta && (
          <TaskView
            title={viewTitle ?? meta.title}
            subtitle={store.view === 'project' ? `${stats.active} active in project` : meta.subtitle}
            view={store.view}
            projectId={store.selectedProjectId}
            tasks={store.state.tasks}
            projects={store.state.projects}
            filters={store.filters}
            onFilters={store.setFilters}
            onResetFilters={store.resetFilters}
            onQuickAdd={quickAdd}
            onToggle={store.toggleTask}
            onEdit={setEditing}
            onDelete={store.deleteTask}
            onToggleSubtask={store.toggleSub}
            onMove={(id, dir) => { if (store.view !== 'dashboard' && store.view !== 'settings') store.move(id, dir, filterIds(store, store.view, store.selectedProjectId)); }}
            quickAddRef={quickAddRef}
            emptyMessage={meta.empty}
          />
        )}

        {store.view === 'settings' && (
          <Settings state={store.state} theme={theme} setTheme={setTheme}
            onImport={store.importState} onRestoreSample={store.restoreSample} onClearAll={store.clearAll}
            onAddProject={store.addProject} onRenameProject={(id, name) => store.updateProject(id, { name })}
            onDeleteProject={store.deleteProject} />
        )}

        <footer className="mt-10 border-t pt-4 text-xs text-muted-foreground">
          Local-first · Press <kbd className="rounded border px-1">N</kbd> for quick-add, <kbd className="rounded border px-1">/</kbd> for search.
        </footer>
      </main>

      {showNew && (
        <TaskForm projects={store.state.projects} categories={categories} defaultProjectId={store.view === 'project' ? store.selectedProjectId : null}
          onClose={() => setShowNew(false)} onSave={(d) => saveDraft(d)} />
      )}
      {editing && (
        <TaskForm initial={editing} projects={store.state.projects} categories={categories}
          onClose={() => setEditing(null)} onSave={(d, id) => saveDraft(d, id ?? editing.id)} />
      )}
      {showProject && <ProjectDialog onClose={() => setShowProject(false)} onSubmit={(name, color) => store.addProject(name, color)} />}

      {store.toast && (
        <div role="status" aria-live="polite" className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg">
          <Check className="h-4 w-4" /> {store.toast}
        </div>
      )}
    </div>
  );
}

function filterIds(store: ReturnType<typeof useTaskStore>, view: Exclude<View, 'dashboard' | 'settings'>, projectId: string | null): string[] {
  return filterTasks(store.state.tasks, store.filters, view, projectId ?? undefined).map((t) => t.id);
}
