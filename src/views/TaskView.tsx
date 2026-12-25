import type { Project, Task, TaskFilters, View } from '@/types';
import { filterTasks } from '@/lib/tasks';
import { FilterBar } from '@/components/tasks/FilterBar';
import { QuickAdd } from '@/components/tasks/QuickAdd';
import { TaskItem } from '@/components/tasks/TaskItem';
import type { RefObject } from 'react';

interface Props {
  title: string;
  subtitle: string;
  view: Exclude<View, 'dashboard' | 'settings'>;
  projectId?: string | null;
  tasks: Task[];
  projects: Project[];
  filters: TaskFilters;
  onFilters: (patch: Partial<TaskFilters>) => void;
  onResetFilters: () => void;
  onQuickAdd: (title: string) => void;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  quickAddRef: RefObject<HTMLInputElement | null>;
  emptyMessage: string;
}

export function TaskView(props: Props) {
  const visible = filterTasks(props.tasks, props.filters, props.view, props.projectId ?? undefined);
  const ids = visible.map((t) => t.id);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{props.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{props.subtitle} · {visible.length} shown</p>
      </div>
      <QuickAdd onAdd={props.onQuickAdd} inputRef={props.quickAddRef} />
      <FilterBar filters={props.filters} categories={[...new Set(props.tasks.map((t) => t.category))].sort()} onChange={props.onFilters} onReset={props.onResetFilters} />
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="font-medium">{props.emptyMessage}</p>
          <p className="mt-1 text-sm text-muted-foreground">Try clearing filters, or add a task above.</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((task, i) => (
            <TaskItem
              key={task.id}
              task={task}
              projects={props.projects}
              onToggle={props.onToggle}
              onEdit={props.onEdit}
              onDelete={props.onDelete}
              onToggleSubtask={props.onToggleSubtask}
              onMove={(id, dir) => props.onMove(id, dir)}
              canMoveUp={props.filters.sort === 'manual' && i > 0}
              canMoveDown={props.filters.sort === 'manual' && i < visible.length - 1}
            />
          ))}
        </ul>
      )}
      {ids.length === 0 && <span className="sr-only">{ids.length} tasks</span>}
    </div>
  );
}
