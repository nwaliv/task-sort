import type { Tasks } from './tasks';

/** The task list, plus what is needed to step back through recent changes. */
export interface History {
  readonly tasks: Tasks;
  readonly past: readonly { readonly tasks: Tasks; readonly message: string }[];
}

export const MAX_UNDO = 50;

export function startHistory(tasks: Tasks = []): History {
  return { tasks, past: [] };
}

/** Records a change with the message shown beside Undo. A non-change is ignored. */
export function record(history: History, tasks: Tasks, message: string): History {
  if (tasks === history.tasks) return history;
  const past = [...history.past, { tasks: history.tasks, message }].slice(-MAX_UNDO);
  return { tasks, past };
}

/** Adds to the latest change, so that one Undo reverses both. */
export function amend(history: History, tasks: Tasks): History {
  return tasks === history.tasks ? history : { ...history, tasks };
}

/** What Undo would reverse next, or null when there is nothing to undo. */
export function nextUndo(history: History): string | null {
  return history.past.at(-1)?.message ?? null;
}

export function undo(history: History): History {
  const last = history.past.at(-1);
  return last ? { tasks: last.tasks, past: history.past.slice(0, -1) } : history;
}

/** Called when the user changes windows, where Undo no longer has context. */
export function forgetPast(history: History): History {
  return history.past.length ? { ...history, past: [] } : history;
}
