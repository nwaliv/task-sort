import { useRef, useState } from 'react';
import { TitleInput } from '../components/TitleInput';
import { inbox } from '../core/tasks';
import type { ViewProps } from './props';

export function Inbox({ tasks, dispatch }: ViewProps) {
  const waiting = inbox(tasks);
  const [editing, setEditing] = useState<string | null>(null);
  const refocus = useRef<string | null>(null);

  return (
    <>
      <h2>Inbox</h2>
      {waiting.length > 0 && <p className="soft hint">Select a task to change its wording.</p>}
      <ul className="inbox-list">
        {waiting.length === 0 && <li>Nothing waiting. New tasks land here first.</li>}
        {waiting.map((task) => (
          <li key={task.id}>
            {editing === task.id ? (
              <TitleInput
                title={task.title}
                onFinish={(title, viaKeyboard) => {
                  if (title !== null) dispatch({ type: 'edit', id: task.id, title });
                  if (viaKeyboard) refocus.current = task.id;
                  setEditing(null);
                }}
              />
            ) : (
              <button
                className="name"
                aria-label={`Edit ${task.title}`}
                ref={(button) => {
                  if (!button || refocus.current !== task.id) return;
                  refocus.current = null;
                  button.focus();
                }}
                onClick={() => setEditing(task.id)}
              >
                {task.title}
              </button>
            )}
            <button
              aria-label={`Let go of ${task.title}`}
              onClick={() => dispatch({ type: 'letGo', id: task.id })}
            >
              Let it go
            </button>
          </li>
        ))}
      </ul>
      {waiting.length > 0 && <a className="button main" href="#sort">Start sorting</a>}
    </>
  );
}
