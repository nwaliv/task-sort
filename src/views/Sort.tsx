import { useEffect } from 'react';
import { BOX_TEXT } from '../boxes';
import { BOXES, inbox } from '../core/tasks';
import type { ViewProps } from './props';

export function Sort({ tasks, dispatch }: ViewProps) {
  const waiting = inbox(tasks);
  const current = waiting[0];
  const currentId = current?.id;

  // Keys 1 to 4 pick a box, unless the user is typing somewhere.
  useEffect(() => {
    if (!currentId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest('input, select, textarea')) return;
      const box = BOXES[Number(event.key) - 1];
      if (box) dispatch({ type: 'move', id: currentId, place: box });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentId, dispatch]);

  if (!current) {
    return (
      <>
        <h2>Your inbox is empty</h2>
        <p className="hint after">Add another task above, or see what you sorted.</p>
        <a className="button main" href="#board">Open the board</a>
      </>
    );
  }

  return (
    <>
      <p className="soft">
        {waiting.length === 1 ? 'Last one in your inbox' : `${waiting.length} tasks to sort`}
      </p>
      <h2>{current.title}</h2>
      <div className="row now-actions">
        {waiting.length > 1 && (
          <button onClick={() => dispatch({ type: 'postpone', id: current.id })}>Come back to it</button>
        )}
        <button onClick={() => dispatch({ type: 'letGo', id: current.id })}>Let it go</button>
      </div>
      <div className="grid">
        {BOXES.map((box) => (
          <button
            key={box}
            className={`choice ${box}`}
            onClick={() => dispatch({ type: 'move', id: current.id, place: box })}
          >
            <b><i className="dot" />{BOX_TEXT[box].name}</b>
            <span>{BOX_TEXT[box].question}</span>
            <span className="soft action">{BOX_TEXT[box].action}</span>
          </button>
        ))}
      </div>
      <p className="soft small keys">On a keyboard, press 1 to 4 to pick a box.</p>
    </>
  );
}
