import { useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronUp, Clock3, Flag, GripVertical, Repeat, Trash2 } from 'lucide-react';
import type { Priority, Project, Task } from '@/types';
import { cn } from '@/lib/utils';
import { isOverdue, relativeDueLabel } from '@/lib/dates';
import { subtaskProgress } from '@/lib/tasks';
import { IconButton } from '@/components/ui/primitives';

const PRIORITY_CLASSES: Record<Priority, string> = {
  high: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  medium: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
  low: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
};

interface Props {
  task: Task;
  projects: Project[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  showMove?: boolean;
}

export function TaskItem({ task, projects, onToggle, onEdit, onDelete, onToggleSubtask, onMove, canMoveUp, canMoveDown, showMove = true }: Props) {
  const [expanded, setExpanded] = useState(false);
  const progress = subtaskProgress(task);
  const overdue = isOverdue(task.dueDate, task.completed);
  const dueLabel = relativeDueLabel(task.dueDate, task.completed);
  const project = projects.find((p) => p.id === task.projectId);

  return (
    <li className={cn('group rounded-xl border bg-card p-3.5 shadow-sm transition-shadow hover:shadow', task.completed && 'opacity-70')}>
      <div className="flex items-start gap-3">
        {showMove && (
          <span className="mt-1 hidden text-muted-foreground sm:flex" aria-hidden><GripVertical className="h-4 w-4" /></span>
        )}
        <button
          type="button"
          aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
          aria-pressed={task.completed}
          onClick={() => onToggle(task.id)}
          className={cn(
            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
            task.completed ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/50 hover:border-primary',
          )}
        >
          {task.completed && <Check className="h-3.5 w-3.5" />}
        </button>
        <div className="min-w-0 flex-1 cursor-pointer" onClick={() => onEdit(task)}>
          <p className={cn('text-[15px] font-medium leading-snug', task.completed && 'line-through decoration-muted-foreground/60')}>
            {task.title}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn('inline-flex items-center rounded-full border px-1.5 py-0.5 font-medium', PRIORITY_CLASSES[task.priority])}>
              <Flag className="mr-1 h-3 w-3" /> {task.priority}
            </span>
            <span className="rounded-full border px-1.5 py-0.5">{task.category}</span>
            {project && (
              <span className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color }} aria-hidden /> {project.name}
              </span>
            )}
            {dueLabel && (
              <span className={cn('inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5', overdue && 'border-red-200 bg-red-50 font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300')}>
                <Calendar className="h-3 w-3" /> {dueLabel}
              </span>
            )}
            {task.recurrence !== 'none' && (
              <span className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5"><Repeat className="h-3 w-3" /> {task.recurrence}</span>
            )}
            {progress.total > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <span className="block h-full bg-primary" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                </span>
                {progress.done}/{progress.total}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {showMove && (
            <>
              <IconButton aria-label={`Move ${task.title} up`} disabled={!canMoveUp} className="disabled:opacity-30" onClick={() => onMove(task.id, -1)}><ChevronUp className="h-4 w-4" /></IconButton>
              <IconButton aria-label={`Move ${task.title} down`} disabled={!canMoveDown} className="disabled:opacity-30" onClick={() => onMove(task.id, 1)}><ChevronDown className="h-4 w-4" /></IconButton>
            </>
          )}
          {task.subtasks.length > 0 && (
            <IconButton aria-label={expanded ? 'Hide subtasks' : 'Show subtasks'} aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
              <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} />
            </IconButton>
          )}
          <IconButton aria-label={`Delete ${task.title}`} className="hover:text-red-600" onClick={() => onDelete(task.id)}><Trash2 className="h-4 w-4" /></IconButton>
        </div>
      </div>
      {(expanded && task.subtasks.length > 0) && (
        <ul className="ml-8 mt-3 space-y-1.5 border-l-2 pl-4" aria-label="Subtasks">
          {task.subtasks.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <button type="button" aria-label={s.completed ? `Reopen subtask ${s.title}` : `Complete subtask ${s.title}`} aria-pressed={s.completed} onClick={() => onToggleSubtask(task.id, s.id)}
                className={cn('h-4 w-4 shrink-0 rounded border-2', s.completed ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/50')} />
              <span className={cn('text-sm', s.completed && 'text-muted-foreground line-through')}>{s.title}</span>
            </li>
          ))}
        </ul>
      )}
      {expanded && task.description && <p className="ml-8 mt-3 text-sm leading-relaxed text-muted-foreground">{task.description}</p>}
      {!showMove && task.recurrence !== 'none' && task.completed && (
        <p className="mt-2 ml-8 flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="h-3 w-3" /> Next occurrence was scheduled automatically.</p>
      )}
    </li>
  );
}
