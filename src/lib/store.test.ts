import { describe, expect, it } from 'vitest';
import { parseImport, parseState, STORAGE_KEY, loadState, saveState } from './store';
import { sampleState } from './sample';

describe('storage', () => {
  it('round-trips state', () => {
    const state = sampleState();
    saveState(state);
    expect(loadState()?.tasks).toHaveLength(state.tasks.length);
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Review quarterly report');
  });

  it('rejects invalid JSON and shapes', () => {
    expect(parseState('{bad')).toBeNull();
    expect(parseState('[]')).toBeNull();
    expect(() => parseImport('not json')).toThrow(/valid JSON/);
    expect(() => parseImport('{"tasks":1}')).toThrow(/valid/);
  });

  it('drops malformed tasks and dangling project references', () => {
    const imported = parseImport(JSON.stringify({
      tasks: [
        { id: '1', title: 'Good', priority: 'low', recurrence: 'none', dueDate: null, projectId: 'missing' },
        { id: '2', title: '', priority: 'low', recurrence: 'none' },
        { id: '3', title: 'Bad priority', priority: 'urgent', recurrence: 'none' },
      ],
      projects: [],
    }));
    expect(imported.tasks.map((x) => x.id)).toEqual(['1']);
    expect(imported.tasks[0].projectId).toBeNull();
  });
});
