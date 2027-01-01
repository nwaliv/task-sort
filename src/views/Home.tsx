import type { ReactNode } from 'react';
import { inbox, openCount } from '../core/tasks';
import { sampleTasks } from '../samples';
import type { ViewProps } from './props';

interface Props extends ViewProps {
  /** The large "add a task" form. */
  children: ReactNode;
}

export function Home({ tasks, dispatch, children }: Props) {
  const waiting = inbox(tasks).length;
  const fires = openCount(tasks, 'fire');

  return (
    <>
      <h2>What's on your mind?</h2>
      <p className="soft">Get it all down first. You can sort it later.</p>
      {children}
      {(waiting > 0 || fires > 0) && (
        <p className="counts">
          {waiting > 0 && (
            <a href="#inbox">{waiting} {waiting === 1 ? 'task' : 'tasks'} in your inbox</a>
          )}
          {fires > 0 && <a href="#board" className="fire"><i className="dot" />{fires} in Fire</a>}
        </p>
      )}
      {waiting > 0 && <a className="button main" href="#sort">Start sorting</a>}
      {tasks.length === 0 && (
        <button onClick={() => dispatch({ type: 'addSamples', tasks: sampleTasks() })}>
          Try it with sample tasks
        </button>
      )}
      <p className="soft small where">
        Preview build: tasks aren't saved yet, so a refresh clears them.
      </p>
    </>
  );
}
