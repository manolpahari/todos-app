import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, beforeEach } from 'vitest';
import App from '../App';

describe('App', () => {
  beforeEach(() => localStorage.clear());

  it('loads dashboard with sample data', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Dashboard/ })).toBeInTheDocument();
    expect(screen.getByText('Review quarterly report')).toBeInTheDocument();
  });

  it('adds a task via quick-add and persists it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /^Inbox/ }));
    await user.type(screen.getByLabelText('Quick add task'), 'Write tests');
    await user.click(screen.getByLabelText('Add task'));
    expect(await screen.findByText('Write tests')).toBeInTheDocument();
    expect(localStorage.getItem('taskflow:state:v1')).toContain('Write tests');
  });

  it('completes a task from the board', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Complete Water the plants'));
    expect(screen.getByLabelText('Reopen Water the plants')).toBeInTheDocument();
    // Daily recurrence spawns a next occurrence (due tomorrow).
    expect(screen.getAllByText('Water the plants').length).toBeGreaterThanOrEqual(2);
  });
});
