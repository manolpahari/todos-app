import { ArrowRight, CalendarDays, CalendarRange, CheckCircle2, CircleAlert, Flame, Flag, ListChecks } from 'lucide-react';
import type { Project, Task, View } from '@/types';
import { computeStats, filterTasks, DEFAULT_FILTERS } from '@/lib/tasks';
import { isOverdue, isToday } from '@/lib/dates';
import { TaskItem } from '@/components/tasks/TaskItem';
import { Card, Button } from '@/components/ui/primitives';
import type { ReactNode } from 'react';

interface Handlers {
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

function StatCard({ label, value, hint, icon, onClick }: { label: string; value: number | string; hint?: string; icon: ReactNode; onClick?: () => void }) {
  const body = (
    <>
      <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">{icon}{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </>
  );
  return onClick
    ? <button type="button" onClick={onClick} className="rounded-xl border bg-card p-4 text-left shadow-sm transition-shadow hover:shadow">{body}</button>
    : <div className="rounded-xl border bg-card p-4 shadow-sm">{body}</div>;
}

function Section({ tasks, projects, empty, handlers }: { tasks: Task[]; projects: Project[]; empty: string; handlers: Handlers }) {
  if (tasks.length === 0) return <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {tasks.map((t) => (
        <TaskItem key={t.id} task={t} projects={projects} showMove={false} canMoveUp={false} canMoveDown={false}
          onToggle={handlers.onToggle} onEdit={handlers.onEdit} onDelete={handlers.onDelete}
          onToggleSubtask={handlers.onToggleSubtask} onMove={() => undefined} />
      ))}
    </ul>
  );
}

export function Dashboard({ tasks, projects, onNavigate, onToggle, onEdit, onDelete, onToggleSubtask }: { tasks: Task[]; projects: Project[]; onNavigate: (v: View, p?: string) => void } & Handlers) {
  const stats = computeStats(tasks);
  const handlers = { onToggle, onEdit, onDelete, onToggleSubtask };
  const todayTasks = filterTasks(tasks, DEFAULT_FILTERS, 'today');
  const overdueTasks = tasks.filter((t) => isOverdue(t.dueDate, t.completed));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">What needs attention, at a glance.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Due today" value={stats.dueToday} icon={<CalendarDays className="h-4 w-4" />} onClick={() => onNavigate('today')} />
        <StatCard label="Overdue" value={stats.overdue} icon={<CircleAlert className="h-4 w-4" />} onClick={() => onNavigate('inbox')} />
        <StatCard label="Upcoming" value={stats.upcoming} icon={<CalendarRange className="h-4 w-4" />} onClick={() => onNavigate('upcoming')} />
        <StatCard label="Completed" value={stats.completed} icon={<CheckCircle2 className="h-4 w-4" />} onClick={() => onNavigate('completed')} />
        <StatCard label="Done today" value={stats.doneToday} hint="Completed today" icon={<Flame className="h-4 w-4" />} />
        <StatCard label="Progress" value={`${stats.completionRate}%`} hint={`${stats.completed} of ${stats.total} done`} icon={<Flag className="h-4 w-4" />} onClick={() => onNavigate('completed')} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section aria-labelledby="dash-today">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="dash-today" className="text-base font-semibold">Due today</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('today')}>View all <ArrowRight className="h-4 w-4" /></Button>
          </div>
          <Section tasks={todayTasks} projects={projects} empty="Nothing due today. Nice." handlers={handlers} />
        </section>
        <section aria-labelledby="dash-overdue">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="dash-overdue" className="text-base font-semibold">Overdue</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('inbox')}>View all <ArrowRight className="h-4 w-4" /></Button>
          </div>
          <Section tasks={overdueTasks} projects={projects} empty="No overdue tasks." handlers={handlers} />
        </section>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section aria-labelledby="dash-upcoming">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="dash-upcoming" className="text-base font-semibold">Upcoming</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('upcoming')}>View all <ArrowRight className="h-4 w-4" /></Button>
          </div>
          <Section tasks={filterTasks(tasks, { ...DEFAULT_FILTERS, sort: 'due' }, 'upcoming').slice(0, 5)} projects={projects} empty="Nothing scheduled ahead." handlers={handlers} />
        </section>
        <section aria-labelledby="dash-progress">
          <h2 id="dash-progress" className="mb-2 flex items-center gap-2 text-base font-semibold"><ListChecks className="h-4 w-4" /> Progress</h2>
          <Card className="p-4">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={stats.completionRate} aria-valuemin={0} aria-valuemax={100} aria-label="Overall completion">
              <div className="h-full bg-primary transition-all" style={{ width: `${stats.completionRate}%` }} />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {stats.active} active · {stats.completed} completed · {stats.upcoming} upcoming · {Object.entries(stats.byPriority).map(([k, v]) => `${v} ${k}`).join(' · ')} active by priority
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Tasks are stored locally in your browser — nothing is sent to a server.</p>
          </Card>
        </section>
      </div>
    </div>
  );
}

export { isToday };
