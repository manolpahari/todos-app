import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Project, Task } from '@/types';
import { PRIORITIES, PROJECT_COLORS, RECURRENCES, RECURRENCE_LABEL, PRIORITY_LABEL } from '@/types';
import { cn, uid } from '@/lib/utils';
import { EMPTY_DRAFT, draftFromTask, validateDraft, type TaskDraft } from '@/lib/tasks';
import { Button, Field, Input, Select, Textarea, IconButton } from '@/components/ui/primitives';
import { isToday } from '@/lib/dates';
import { todayKey } from '@/lib/dates';

interface Props {
  initial?: Task | null;
  projects: Project[];
  categories: string[];
  defaultProjectId?: string | null;
  onClose: () => void;
  onSave: (draft: TaskDraft, id?: string) => void;
}

export function TaskForm({ initial, projects, categories, defaultProjectId, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<TaskDraft>(() => initial ? draftFromTask(initial) : { ...EMPTY_DRAFT, projectId: defaultProjectId ?? null });
  const [error, setError] = useState<string | null>(null);
  const [newSubtask, setNewSubtask] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => { titleRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = <K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateDraft(draft);
    if (err) { setError(err); return; }
    onSave(draft, initial?.id);
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    setDraft((d) => ({ ...d, subtasks: [...d.subtasks, { id: uid(), title: newSubtask.trim(), completed: false }] }));
    setNewSubtask('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={initial ? 'Edit task' : 'New task'} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form onSubmit={submit} className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border bg-card p-5 shadow-xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">{initial ? 'Edit task' : 'New task'}</h2>
          <IconButton aria-label="Close" onClick={onClose}><X className="h-4 w-4" /></IconButton>
        </div>
        <div className="space-y-4">
          <Field label="Title" htmlFor="tf-title">
            <Input ref={titleRef} id="tf-title" value={draft.title} onChange={(e) => set('title', e.target.value)} placeholder="What needs doing?" autoComplete="off" />
          </Field>
          <Field label="Description" htmlFor="tf-desc">
            <Textarea id="tf-desc" value={draft.description} onChange={(e) => set('description', e.target.value)} placeholder="Optional details…" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Due date" htmlFor="tf-due">
              <Input id="tf-due" type="date" value={draft.dueDate ?? ''} onChange={(e) => set('dueDate', e.target.value || null)} />
            </Field>
            <Field label="Priority" htmlFor="tf-priority">
              <Select id="tf-priority" label="Priority" value={draft.priority} onChange={(e) => set('priority', e.target.value as TaskDraft['priority'])}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </Select>
            </Field>
            <Field label="Project" htmlFor="tf-project">
              <Select id="tf-project" label="Project" value={draft.projectId ?? ''} onChange={(e) => set('projectId', e.target.value || null)}>
                <option value="">No project</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>
            <Field label="Category" htmlFor="tf-category">
              <div className="flex gap-2">
                <Input id="tf-category" list="tf-categories" value={draft.category} onChange={(e) => set('category', e.target.value)} />
                <datalist id="tf-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
              </div>
            </Field>
            <Field label="Repeat" htmlFor="tf-recurrence">
              <Select id="tf-recurrence" label="Repeat" value={draft.recurrence} onChange={(e) => set('recurrence', e.target.value as TaskDraft['recurrence'])}>
                {RECURRENCES.map((r) => <option key={r} value={r}>{RECURRENCE_LABEL[r]}</option>)}
              </Select>
            </Field>
            <div className="flex items-end gap-2 pb-1">
              <Button variant="outline" type="button" onClick={() => set('dueDate', todayKey())}>Today</Button>
              <Button variant="outline" type="button" onClick={() => set('dueDate', null)}>No date</Button>
            </div>
          </div>
          <Field label="Subtasks" htmlFor="tf-subtask">
            <div className="space-y-2">
              {draft.subtasks.map((s) => (
                <div key={s.id} className="flex items-center gap-2 rounded-lg border border-dashed bg-muted/50 px-2.5 py-1.5">
                  <span className="flex-1 text-sm">{s.title}</span>
                  <IconButton aria-label={`Remove subtask ${s.title}`} onClick={() => setDraft((d) => ({ ...d, subtasks: d.subtasks.filter((x) => x.id !== s.id) }))}><X className="h-3.5 w-3.5" /></IconButton>
                </div>
              ))}
              <div className="flex gap-2">
                <Input id="tf-subtask" value={newSubtask} onChange={(e) => setNewSubtask(e.target.value)} placeholder="Add a checklist item" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubtask(); } }} />
                <Button type="button" variant="secondary" onClick={addSubtask}>Add</Button>
              </div>
            </div>
          </Field>
          {draft.recurrence !== 'none' && !draft.dueDate && <p className="text-sm text-amber-600 dark:text-amber-400">Recurring tasks need a due date to schedule the next occurrence.</p>}
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit">{initial ? 'Save changes' : 'Add task'}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function ProjectColorDot({ color, className }: { color: string; className?: string }) {
  return <span className={cn('inline-block h-2.5 w-2.5 shrink-0 rounded-full', className)} style={{ backgroundColor: color }} aria-hidden />;
}

export { PROJECT_COLORS };
export { isToday };
