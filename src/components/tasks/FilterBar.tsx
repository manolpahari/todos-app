import type { Priority, SortKey, TaskFilters } from '@/types';
import { PRIORITIES, PRIORITY_LABEL } from '@/types';
import { Input, Select } from '@/components/ui/primitives';
import { Search, X } from 'lucide-react';

interface Props {
  filters: TaskFilters;
  categories: string[];
  onChange: (patch: Partial<TaskFilters>) => void;
  onReset: () => void;
}

export function FilterBar({ filters, categories, onChange, onReset }: Props) {
  const active = filters.query || filters.priority !== 'all' || filters.category !== 'all' || filters.due !== 'all' || filters.sort !== 'manual';
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          className="pl-9"
          type="search"
          placeholder="Search tasks, descriptions, categories…  ( / )"
          value={filters.query}
          onChange={(e) => onChange({ query: e.target.value })}
          aria-label="Search tasks"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Select label="Filter by priority" value={filters.priority} onChange={(e) => onChange({ priority: e.target.value as TaskFilters['priority'] })} className="w-auto">
          <option value="all">All priorities</option>
          {PRIORITIES.map((p: Priority) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
        </Select>
        <Select label="Filter by category" value={filters.category} onChange={(e) => onChange({ category: e.target.value })} className="w-auto">
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select label="Filter by due date" value={filters.due} onChange={(e) => onChange({ due: e.target.value as TaskFilters['due'] })} className="w-auto">
          <option value="all">Any date</option>
          <option value="overdue">Overdue</option>
          <option value="today">Due today</option>
          <option value="week">Next 7 days</option>
          <option value="nodate">No date</option>
        </Select>
        <Select label="Sort tasks" value={filters.sort} onChange={(e) => onChange({ sort: e.target.value as SortKey })} className="w-auto">
          <option value="manual">Manual order</option>
          <option value="due">Due date</option>
          <option value="priority">Priority</option>
          <option value="created">Newest first</option>
          <option value="title">Title A–Z</option>
        </Select>
        {active && (
          <button type="button" onClick={onReset} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
