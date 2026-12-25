import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Input } from '@/components/ui/primitives';

interface Props {
  onAdd: (title: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export function QuickAdd({ onAdd, inputRef }: Props) {
  const [title, setTitle] = useState('');
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim());
    setTitle('');
  };
  return (
    <form onSubmit={submit} className="flex gap-2">
      <Input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Quick add a task… press N, then Enter"
        aria-label="Quick add task"
        autoComplete="off"
      />
      <Button type="submit" disabled={!title.trim()} aria-label="Add task"><Plus className="h-4 w-4" /> <span className="hidden sm:inline">Add</span></Button>
    </form>
  );
}
