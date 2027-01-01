import { useRef, useState } from 'react';
import { BOX_TEXT } from '../boxes';
import { CheckTask } from '../components/CheckTask';
import { TitleInput } from '../components/TitleInput';
import { BOXES, boxTasks, openCount, type Box, type Place, type Task } from '../core/tasks';
import { formatDay } from '../lib/day';
import type { ViewProps } from './props';

export function Board({ tasks, dispatch }: ViewProps) {
  // Only one task shows its actions at a time.
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <>
      <div className="row spread">
        <h2>Board</h2>
        {tasks.some((task) => task.done) && (
          <button onClick={() => dispatch({ type: 'clearDone' })}>Clear done tasks</button>
        )}
      </div>
      <div className="grid boxes">
        {BOXES.map((box) => {
          const list = boxTasks(tasks, box);
          return (
            <section key={box} className={`box ${box}`} aria-labelledby={`box-${box}`}>
              <h3 id={`box-${box}`}><i className="dot" />{BOX_TEXT[box].name}</h3>
              <p className="soft small">{BOX_TEXT[box].position}</p>
              <ul>
                {list.length === 0 && <li className="soft">{BOX_TEXT[box].empty}</li>}
                {list.map((task) => (
                  <li key={task.id} className={task.id === selected ? 'selected' : undefined}>
                    {task.done ? (
                      <CheckTask task={task} onDone={(id, done) => dispatch({ type: 'setDone', id, done })} />
                    ) : (
                      <OpenTask
                        task={task}
                        box={box}
                        selected={task.id === selected}
                        onSelect={setSelected}
                        dispatch={dispatch}
                      />
                    )}
                  </li>
                ))}
              </ul>
              {box === 'routine' && openCount(tasks, box) > 0 && (
                <a className="button" href="#batch">Start a batch</a>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

interface OpenTaskProps {
  task: Task;
  box: Box;
  selected: boolean;
  onSelect: (id: string | null) => void;
  dispatch: ViewProps['dispatch'];
}

function OpenTask({ task, box, selected, onSelect, dispatch }: OpenTaskProps) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);

  return (
    <>
      <div className="task">
        <label className="tick">
          <input
            type="checkbox"
            aria-label={`Mark ${task.title} done`}
            checked={false}
            onChange={() => {
              if (selected) onSelect(null);
              dispatch({ type: 'setDone', id: task.id, done: true });
            }}
          />
        </label>
        {editing ? (
          <TitleInput
            title={task.title}
            onFinish={(title, viaKeyboard) => {
              if (title !== null) dispatch({ type: 'edit', id: task.id, title });
              setEditing(false);
              if (viaKeyboard) editButton.current?.focus();
            }}
          />
        ) : (
          <button
            className="name"
            aria-expanded={selected}
            onClick={() => onSelect(selected ? null : task.id)}
          >
            {task.title}
          </button>
        )}
        {box === 'plan' && task.day && <span className="soft small day">{formatDay(task.day)}</span>}
      </div>
      {selected && (
        <div className="actions">
          <button ref={editButton} aria-label={`Edit ${task.title}`} onClick={() => setEditing(true)}>
            Edit
          </button>
          {box === 'plan' && (
            <input
              type="date"
              aria-label={`Day for ${task.title}`}
              value={task.day ?? ''}
              onChange={(event) =>
                dispatch({ type: 'setDay', id: task.id, day: event.target.value || null })}
            />
          )}
          <select
            aria-label={`Move ${task.title}`}
            value=""
            onChange={(event) => {
              onSelect(null);
              dispatch({ type: 'move', id: task.id, place: event.target.value as Place });
            }}
          >
            <option value="" disabled>Move to</option>
            {BOXES.filter((other) => other !== box).map((other) => (
              <option key={other} value={other}>{BOX_TEXT[other].name}</option>
            ))}
            <option value="inbox">Inbox</option>
          </select>
          <button
            aria-label={`Let go of ${task.title}`}
            onClick={() => {
              onSelect(null);
              dispatch({ type: 'letGo', id: task.id });
            }}
          >
            Let it go
          </button>
        </div>
      )}
    </>
  );
}
