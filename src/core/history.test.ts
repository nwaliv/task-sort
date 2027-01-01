import { expect, it } from 'vitest';
import { MAX_UNDO, amend, forgetPast, nextUndo, record, startHistory, undo } from './history';
import { addTask, letGo } from './tasks';

const add = (history = startHistory(), id = 'a') =>
  record(history, addTask(history.tasks, id, `Task ${id}`), `Added ${id}`);

it('steps back one change at a time and names the next one', () => {
  const two = add(add(), 'b');
  expect(nextUndo(two)).toBe('Added b');
  const one = undo(two);
  expect(one.tasks.map((t) => t.id)).toEqual(['a']);
  expect(nextUndo(one)).toBe('Added a');
  expect(undo(one).tasks).toEqual([]);
});

it('does not record an action that changed nothing', () => {
  const history = add();
  expect(record(history, letGo(history.tasks, 'missing'), 'Let go')).toBe(history);
});

it('does nothing when there is no past', () => {
  const history = startHistory();
  expect(undo(history)).toBe(history);
  expect(forgetPast(history)).toBe(history);
  expect(nextUndo(history)).toBeNull();
});

it('forgets the past but keeps the tasks', () => {
  const history = forgetPast(add());
  expect(history.tasks).toHaveLength(1);
  expect(nextUndo(history)).toBeNull();
});

it('keeps a limited number of steps', () => {
  let history = startHistory();
  for (let i = 0; i < MAX_UNDO + 10; i++) history = add(history, String(i));
  expect(history.past).toHaveLength(MAX_UNDO);
});

it('folds a follow-up into the latest change', () => {
  const one = add();
  const amended = amend(one, addTask(one.tasks, 'b', 'Task b'));
  expect(amended.tasks).toHaveLength(2);
  expect(undo(amended).tasks).toEqual([]);
  expect(amend(one, one.tasks)).toBe(one);
});
