import type { Task } from '../core/tasks';

interface Props {
  task: Task;
  onDone: (id: string, done: boolean) => void;
}

/** A task as one big checkbox, used in the batch and for done tasks on the board. */
export function CheckTask({ task, onDone }: Props) {
  return (
    <label className="task">
      <input
        type="checkbox"
        checked={task.done}
        onChange={(event) => onDone(task.id, event.target.checked)}
      />
      <span>{task.title}</span>
    </label>
  );
}
