/**
 * Everything the app remembers, and how each user action changes it. Pure, so
 * it can be tested without a screen. The task rules themselves are in core.
 */
import { BOX_TEXT } from '../boxes';
import {
  amend, forgetPast, nextUndo, record, startHistory, undo, type History,
} from '../core/history';
import {
  addTask, clearDone, editTitle, letGo, moveTask, postponeTask, setDay, setDone,
  type Place, type Task, type Tasks,
} from '../core/tasks';

export const VIEWS = ['home', 'inbox', 'sort', 'board', 'batch'] as const;
export type View = (typeof VIEWS)[number];

export interface AppState {
  readonly view: View;
  readonly history: History;
  /** What just happened, shown beside Undo. Empty when there is nothing to say. */
  readonly message: string;
  /** The task just moved to Plan, while the app offers to give it a day. */
  readonly askDayFor: string | null;
  /** The task whose day edits join the latest change, rather than adding undo steps. */
  readonly dayEditsJoin: string | null;
}

export type Action =
  | { type: 'go'; view: View }
  | { type: 'add'; id: string; title: string }
  | { type: 'addSamples'; tasks: readonly Task[] }
  | { type: 'move'; id: string; place: Place }
  | { type: 'postpone'; id: string }
  | { type: 'edit'; id: string; title: string }
  | { type: 'setDay'; id: string; day: string | null }
  | { type: 'setDone'; id: string; done: boolean }
  | { type: 'letGo'; id: string }
  | { type: 'clearDone' }
  | { type: 'finishBatch' }
  | { type: 'undo' };

const QUIET = { message: '', askDayFor: null, dayEditsJoin: null };

export function startApp(view: View = 'home', tasks: Tasks = []): AppState {
  return { view, history: startHistory(tasks), ...QUIET };
}

export function reduce(state: AppState, action: Action): AppState {
  const { history } = state;
  const { tasks } = history;
  const titleOf = (id: string) => `“${tasks.find((task) => task.id === id)?.title}”`;

  /** Applies a change and announces it. Ignored actions leave everything alone. */
  const change = (next: Tasks, message: string, extra: Partial<AppState> = {}): AppState =>
    next === tasks
      ? state
      : { ...state, ...QUIET, history: record(history, next, message), message, ...extra };

  switch (action.type) {
    case 'go':
      if (action.view === state.view) return state;
      return { view: action.view, history: forgetPast(history), ...QUIET };

    case 'add': {
      const next = addTask(tasks, action.id, action.title);
      return change(next, `Added “${next.at(-1)?.title}” to the inbox.`);
    }

    case 'addSamples':
      return change(tasks.length ? tasks : action.tasks, 'Added sample tasks.');

    case 'move': {
      const sorting = tasks.find((task) => task.id === action.id)?.place === 'inbox';
      const place = action.place === 'inbox' ? 'the inbox' : BOX_TEXT[action.place].name;
      const planned = action.place === 'plan' ? action.id : null;
      return change(
        moveTask(tasks, action.id, action.place),
        `${titleOf(action.id)} ${sorting ? 'is in' : 'moved to'} ${place}.`,
        { askDayFor: planned, dayEditsJoin: planned },
      );
    }

    case 'postpone':
      return change(postponeTask(tasks, action.id), `${titleOf(action.id)} moved to the back of the inbox.`);

    case 'edit': {
      const next = editTitle(tasks, action.id, action.title);
      return change(next, `Changed to “${next.find((task) => task.id === action.id)?.title}”.`);
    }

    case 'setDay': {
      const next = setDay(tasks, action.id, action.day);
      // Typing a date sends several changes, which should be one step to undo.
      if (state.dayEditsJoin === action.id) return { ...state, history: amend(history, next) };
      return change(next, `Changed the day for ${titleOf(action.id)}.`, { dayEditsJoin: action.id });
    }

    case 'setDone':
      return change(
        setDone(tasks, action.id, action.done),
        action.done ? `Done: ${titleOf(action.id)}.` : `${titleOf(action.id)} is open again.`,
      );

    case 'letGo':
      return change(letGo(tasks, action.id), `Let go of ${titleOf(action.id)}.`);

    case 'clearDone':
      return change(clearDone(tasks), 'Cleared done tasks.');

    case 'finishBatch': {
      const next = clearDone(tasks, 'routine');
      const count = tasks.length - next.length;
      const board = reduce(state, { type: 'go', view: 'board' });
      if (!count) return board;
      const message = `Batch finished: ${count} ${count === 1 ? 'task' : 'tasks'} done.`;
      return { ...board, history: record(board.history, next, message), message };
    }

    case 'undo': {
      if (!history.past.length) return state;
      const previous = undo(history);
      const before = nextUndo(previous);
      return {
        ...state, ...QUIET, history: previous,
        message: before ? `Undone. Before that: ${before}` : 'Undone.',
      };
    }
  }
}
