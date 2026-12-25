import { CalendarDays, CalendarRange, CheckCircle2, Inbox, LayoutDashboard, ListChecks, Plus, Settings, X } from 'lucide-react';
import type { Project, Task, View } from '@/types';
import { cn } from '@/lib/utils';
import { todayKey } from '@/lib/dates';
import { IconButton } from '@/components/ui/primitives';

interface Props {
  view: View;
  selectedProjectId: string | null;
  tasks: Task[];
  projects: Project[];
  onNavigate: (view: View, projectId?: string) => void;
  onNewProject: () => void;
  onClose?: () => void;
}

function Count({ n }: { n: number }) {
  return n > 0 ? <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums">{n}</span> : null;
}

export function Sidebar({ view, selectedProjectId, tasks, projects, onNavigate, onNewProject, onClose }: Props) {
  const today = todayKey();
  const active = tasks.filter((t) => !t.completed);
  const navItem = (activeState: boolean, label: string, icon: React.ReactNode, onClick: () => void, count?: number) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      aria-current={activeState ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
        activeState ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
      )}
    >
      {icon}
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && <Count n={count} />}
    </button>
  );

  return (
    <nav aria-label="Views" className="flex h-full w-64 shrink-0 flex-col gap-1 border-r bg-card/60 p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
      <div className="mb-4 flex items-center justify-between px-1 lg:hidden">
        <span className="flex items-center gap-2 text-base font-semibold"><ListChecks className="h-5 w-5 text-primary" /> TaskFlow</span>
        {onClose && <IconButton aria-label="Close navigation" onClick={onClose}><X className="h-4 w-4" /></IconButton>}
      </div>
      {navItem(view === 'dashboard', 'Dashboard', <LayoutDashboard className="h-4 w-4" />, () => onNavigate('dashboard'))}
      {navItem(view === 'inbox', 'Inbox', <Inbox className="h-4 w-4" />, () => onNavigate('inbox'), active.length)}
      {navItem(view === 'today', 'Today', <CalendarDays className="h-4 w-4" />, () => onNavigate('today'), active.filter((t) => t.dueDate === today).length)}
      {navItem(view === 'upcoming', 'Upcoming', <CalendarRange className="h-4 w-4" />, () => onNavigate('upcoming'), active.filter((t) => t.dueDate !== null && t.dueDate > today).length)}
      {navItem(view === 'completed', 'Completed', <CheckCircle2 className="h-4 w-4" />, () => onNavigate('completed'), tasks.filter((t) => t.completed).length)}

      <div className="mt-5 flex items-center justify-between px-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Projects</h2>
        <IconButton aria-label="New project" onClick={onNewProject} className="h-6 w-6"><Plus className="h-4 w-4" /></IconButton>
      </div>
      {projects.length === 0 && <p className="px-3 py-2 text-sm text-muted-foreground">No projects yet.</p>}
      {projects.map((p) =>
        navItem(view === 'project' && selectedProjectId === p.id, p.name, <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />, () => onNavigate('project', p.id), tasks.filter((t) => t.projectId === p.id && !t.completed).length),
      )}
      <div className="mt-auto pt-4">
        {navItem(view === 'settings', 'Settings & data', <Settings className="h-4 w-4" />, () => onNavigate('settings'))}
      </div>
    </nav>
  );
}
