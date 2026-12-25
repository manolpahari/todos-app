import { useRef, useState } from 'react';
import { Download, FolderPlus, Moon, RefreshCw, Sparkles, Sun, Trash2, Upload } from 'lucide-react';
import type { AppState, Theme } from '@/types';
import { PROJECT_COLORS } from '@/types';
import { exportData, parseImport } from '@/lib/store';
import { downloadJson } from '@/lib/utils';
import { Button, Card, Field, Input } from '@/components/ui/primitives';

interface Props {
  state: AppState;
  theme: Theme;
  setTheme: (t: Theme) => void;
  onImport: (state: AppState) => void;
  onRestoreSample: () => void;
  onClearAll: () => void;
  onAddProject: (name: string, color: string) => void;
  onRenameProject: (id: string, name: string) => void;
  onDeleteProject: (id: string) => void;
}

export function Settings({ state, theme, setTheme, onImport, onRestoreSample, onClearAll, onAddProject, onRenameProject, onDeleteProject }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<'clear' | null>(null);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PROJECT_COLORS[0]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    try {
      onImport(parseImport(await file.text()));
    } catch (e) {
      setImportError(e instanceof Error ? e.message : 'Import failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Appearance, projects, and your local data.</p>
      </div>

      <Card className="p-4">
        <h2 className="text-base font-semibold">Appearance</h2>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Theme">
          {(['light', 'dark', 'system'] as Theme[]).map((t) => (
            <Button key={t} variant={theme === t ? 'default' : 'outline'} aria-checked={theme === t} onClick={() => setTheme(t)}>
              {t === 'light' ? <Sun className="h-4 w-4" /> : t === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {t[0].toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <h2 className="text-base font-semibold">Projects</h2>
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(e) => { e.preventDefault(); if (!newName.trim()) return; onAddProject(newName.trim(), newColor); setNewName(''); }}
        >
          <Field label="New project name" htmlFor="set-new-project"><Input id="set-new-project" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Side project" /></Field>
          <div className="flex gap-1.5 pb-1" role="radiogroup" aria-label="Project color">
            {PROJECT_COLORS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={newColor === c} aria-label={`Color ${c}`} onClick={() => setNewColor(c)}
                className="h-7 w-7 rounded-full border-2" style={{ backgroundColor: c, borderColor: newColor === c ? 'var(--foreground)' : 'transparent' }} />
            ))}
          </div>
          <Button type="submit" disabled={!newName.trim()}><FolderPlus className="h-4 w-4" /> Create</Button>
        </form>
        <ul className="mt-4 space-y-2">
          {state.projects.map((p) => (
            <li key={p.id} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
              <Input aria-label={`Rename ${p.name}`} value={p.name} onChange={(e) => onRenameProject(p.id, e.target.value)} onBlur={(e) => { if (e.target.value.trim()) onRenameProject(p.id, e.target.value.trim()); }} />
              <Button variant="ghost" onClick={() => { if (window.confirm(`Delete project “${p.name}”? Its tasks will move to Inbox.`)) onDeleteProject(p.id); }} aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-4">
        <h2 className="text-base font-semibold">Data</h2>
        <p className="mt-1 text-sm text-muted-foreground">{state.tasks.length} tasks · {state.projects.length} projects · stored in localStorage</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => downloadJson(`taskflow-export-${new Date().toISOString().slice(0, 10)}.json`, JSON.parse(exportData(state)))}><Download className="h-4 w-4" /> Export JSON</Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Import JSON</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Import tasks from JSON file"
            onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
          <Button variant="outline" onClick={() => { if (window.confirm('Replace all current data with sample tasks?')) onRestoreSample(); }}><Sparkles className="h-4 w-4" /> Restore sample data</Button>
          <Button variant="destructive" onClick={() => { if (confirm === 'clear') { onClearAll(); setConfirm(null); } else setConfirm('clear'); }}>
            <Trash2 className="h-4 w-4" /> {confirm === 'clear' ? 'Confirm clear all' : 'Clear all data'}
          </Button>
        </div>
        {importError && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{importError}</p>}
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><RefreshCw className="h-3 w-3" /> Export before clearing — import validates the file and rejects invalid data without touching your current tasks.</p>
      </Card>

      <Card className="p-4">
        <h2 className="text-base font-semibold">Keyboard shortcuts</h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div className="flex justify-between gap-4"><dt>N</dt><dd className="text-muted-foreground">Focus quick-add</dd></div>
          <div className="flex justify-between gap-4"><dt>/</dt><dd className="text-muted-foreground">Focus search</dd></div>
          <div className="flex justify-between gap-4"><dt>Enter</dt><dd className="text-muted-foreground">Add / save in forms</dd></div>
          <div className="flex justify-between gap-4"><dt>Esc</dt><dd className="text-muted-foreground">Close dialogs</dd></div>
        </dl>
      </Card>
    </div>
  );
}
