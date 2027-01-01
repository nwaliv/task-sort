import type { Task } from '../core/tasks';
import { dayFromNow } from '../lib/day';

interface Props {
  message: string;
  canUndo: boolean;
  askDayFor: Task | undefined;
  onUndo: () => void;
  onDay: (id: string, day: string | null) => void;
}

/** What just happened, with Undo beside it and a day to pick after sorting into Plan. */
export function Status({ message, canUndo, askDayFor, onUndo, onDay }: Props) {
  return (
    <div className="status row">
      <span role="status" className="soft">{message}</span>
      {askDayFor && (
        <label className="row">
          Which day?
          <input
            type="date"
            min={dayFromNow()}
            value={askDayFor.day ?? ''}
            onChange={(event) => onDay(askDayFor.id, event.target.value || null)}
          />
        </label>
      )}
      {canUndo && <button onClick={onUndo}>Undo</button>}
    </div>
  );
}
