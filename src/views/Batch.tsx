import { CheckTask } from '../components/CheckTask';
import type { ViewProps } from './props';

export function Batch({ tasks, dispatch }: ViewProps) {
  // Kept in sorted order, so a task doesn't jump away as it is ticked.
  const batch = tasks.filter((task) => task.place === 'routine');
  const done = batch.filter((task) => task.done).length;

  return (
    <div className="batch routine">
      <h2>Routine batch</h2>
      <p className="hint">
        {batch.length ? `${done} of ${batch.length} done` : 'Sort some tasks into Routine to fill a batch.'}
      </p>
      <div className="bar"><i style={{ width: `${batch.length ? (done / batch.length) * 100 : 0}%` }} /></div>
      <ul>
        {batch.map((task) => (
          <li key={task.id}>
            <CheckTask task={task} onDone={(id, value) => dispatch({ type: 'setDone', id, done: value })} />
          </li>
        ))}
      </ul>
      <button className="main" onClick={() => dispatch({ type: 'finishBatch' })}>
        {done ? 'Finish batch' : 'Back to board'}
      </button>
    </div>
  );
}
