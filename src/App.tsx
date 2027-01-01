import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { AddTask } from './components/AddTask';
import { Status } from './components/Status';
import { inbox } from './core/tasks';
import { newId } from './lib/id';
import { VIEWS, reduce, startApp, type View } from './state/app';
import { Batch } from './views/Batch';
import { Board } from './views/Board';
import { Home } from './views/Home';
import { Inbox } from './views/Inbox';
import { Sort } from './views/Sort';

const NAV: [View, string][] = [['home', 'Home'], ['inbox', 'Inbox'], ['sort', 'Sort'], ['board', 'Board']];

function viewFromAddress(): View {
  const name = window.location.hash.slice(1);
  return VIEWS.find((view) => view === name) ?? 'home';
}

export function App() {
  const [state, dispatch] = useReducer(reduce, undefined, () => startApp(viewFromAddress()));
  // Shared by both "add a task" boxes, so changing windows never loses half-typed text.
  const [draft, setDraft] = useState('');
  const windowRef = useRef<HTMLElement>(null);
  const { view, history, message } = state;
  const { tasks } = history;

  // The address decides the window, so the back button and bookmarks work.
  useEffect(() => {
    const onHash = () => dispatch({ type: 'go', view: viewFromAddress() });
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Finishing a batch changes the window itself, so the address has to follow.
  useEffect(() => {
    if (viewFromAddress() !== view) window.location.hash = view;
  }, [view]);

  // Start each window at the top. On Home, be ready to type, except on touch
  // screens, where that would open the keyboard over the page.
  const shownView = useRef<View | null>(null);
  useLayoutEffect(() => {
    if (shownView.current === view) return;
    const firstLoad = shownView.current === null;
    shownView.current = view;
    if (view === 'home' && window.matchMedia('(hover: hover)').matches) {
      document.getElementById('idea')?.focus({ preventScroll: true });
    } else if (!firstLoad) {
      windowRef.current?.focus({ preventScroll: true });
    }
    if (!firstLoad) window.scrollTo(0, 0);
  }, [view]);

  // An action can remove the button that was focused. Keep keyboard users in place.
  const firstTasks = useRef(tasks);
  useLayoutEffect(() => {
    if (tasks !== firstTasks.current && document.activeElement === document.body) {
      windowRef.current?.focus({ preventScroll: true });
    }
  }, [tasks]);

  const add = (title: string) => dispatch({ type: 'add', id: newId(), title });
  const waiting = inbox(tasks).length;
  const props = { tasks, dispatch };

  return (
    <>
      <header>
        <h1>Task sorter</h1>
        <nav aria-label="Windows">
          {NAV.map(([name, label]) => (
            <a
              key={name}
              href={`#${name}`}
              aria-current={name === view || (name === 'board' && view === 'batch') ? 'page' : undefined}
            >
              {label}{name === 'inbox' && waiting > 0 && ` ${waiting}`}
            </a>
          ))}
        </nav>
        {(view === 'inbox' || view === 'sort') && (
          <AddTask
            id="title" className="add" placeholder="Add a task to the inbox"
            draft={draft} onDraft={setDraft} onAdd={add}
          />
        )}
      </header>
      <main>
        <Status
          message={message}
          canUndo={history.past.length > 0}
          askDayFor={tasks.find((task) => task.id === state.askDayFor)}
          onUndo={() => dispatch({ type: 'undo' })}
          onDay={(id, day) => dispatch({ type: 'setDay', id, day })}
        />
        <section key={view} ref={windowRef} className={`window ${view}`} tabIndex={-1}>
          {view === 'home' && (
            <Home {...props}>
              <AddTask
                id="idea" className="add large" placeholder="Type a task"
                draft={draft} onDraft={setDraft} onAdd={add}
              />
            </Home>
          )}
          {view === 'inbox' && <Inbox {...props} />}
          {view === 'sort' && <Sort {...props} />}
          {view === 'board' && <Board {...props} />}
          {view === 'batch' && <Batch {...props} />}
        </section>
      </main>
    </>
  );
}
