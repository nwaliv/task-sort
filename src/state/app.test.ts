import { expect, it } from 'vitest';
import type { Task } from '../core/tasks';
import { reduce, startApp, type Action, type AppState } from './app';

const task = (id: string, rest: Partial<Task> = {}): Task => ({
  id, title: id.toUpperCase(), place: 'inbox', day: null, done: false, ...rest,
});
const run = (state: AppState, ...actions: Action[]) => actions.reduce(reduce, state);
const start = (...tasks: Task[]) => startApp('sort', tasks);

it.each<[string, Task, Action]>([
  ['Added “New” to the inbox.', task('a'), { type: 'add', id: 'b', title: ' New ' }],
  ['“A” is in Fire.', task('a'), { type: 'move', id: 'a', place: 'fire' }],
  ['“A” moved to Routine.', task('a', { place: 'fire' }), { type: 'move', id: 'a', place: 'routine' }],
  ['“A” moved to the inbox.', task('a', { place: 'fire' }), { type: 'move', id: 'a', place: 'inbox' }],
  ['Changed to “B”.', task('a'), { type: 'edit', id: 'a', title: 'B' }],
  ['Changed the day for “A”.', task('a', { place: 'plan' }), { type: 'setDay', id: 'a', day: '2027-02-01' }],
  ['Done: “A”.', task('a', { place: 'fire' }), { type: 'setDone', id: 'a', done: true }],
  ['“A” is open again.', task('a', { place: 'fire', done: true }), { type: 'setDone', id: 'a', done: false }],
  ['Let go of “A”.', task('a'), { type: 'letGo', id: 'a' }],
  ['Cleared done tasks.', task('a', { place: 'fire', done: true }), { type: 'clearDone' }],
])('says %s and can undo it', (message, before, action) => {
  const after = run(start(before), action);
  expect(after.message).toBe(message);
  const undone = run(after, { type: 'undo' });
  expect(undone.history.tasks).toEqual([before]);
  expect(undone.message).toBe('Undone.');
});

it('sends a task to the back of the inbox', () => {
  const state = run(start(task('a'), task('b')), { type: 'postpone', id: 'a' });
  expect(state.message).toBe('“A” moved to the back of the inbox.');
  expect(state.history.tasks.map((t) => t.id)).toEqual(['b', 'a']);
});

it('leaves everything alone when an action is ignored', () => {
  const state = run(start(task('a')), { type: 'move', id: 'a', place: 'fire' });
  expect(run(state, { type: 'add', id: 'b', title: '  ' })).toBe(state);
  expect(run(state, { type: 'letGo', id: 'missing' })).toBe(state);
  expect(run(start(), { type: 'undo' }).message).toBe('');
});

it('says what a second undo would reverse', () => {
  const state = run(start(task('a'), task('b')),
    { type: 'move', id: 'a', place: 'fire' }, { type: 'move', id: 'b', place: 'routine' }, { type: 'undo' });
  expect(state.message).toBe('Undone. Before that: “A” is in Fire.');
});

it('offers a day after sorting into Plan, and one undo reverses both', () => {
  const sorted = run(start(task('a')), { type: 'move', id: 'a', place: 'plan' });
  expect(sorted.askDayFor).toBe('a');
  const dated = run(sorted, { type: 'setDay', id: 'a', day: '2027-02-01' });
  expect(dated.askDayFor).toBe('a');
  expect(dated.history.tasks[0]?.day).toBe('2027-02-01');
  expect(run(dated, { type: 'undo' }).history.tasks).toEqual([task('a')]);
});

it('stops offering a day once something else happens', () => {
  const state = run(start(task('a'), task('b')),
    { type: 'move', id: 'a', place: 'plan' }, { type: 'move', id: 'b', place: 'fire' });
  expect(state.askDayFor).toBeNull();
});

it('treats typing a date as one step, separate from earlier changes', () => {
  const state = run(start(task('a', { place: 'plan' }), task('b')),
    { type: 'letGo', id: 'b' },
    { type: 'setDay', id: 'a', day: '0202-02-01' }, { type: 'setDay', id: 'a', day: '2027-02-01' }, { type: 'undo' });
  expect(state.history.tasks).toEqual([task('a', { place: 'plan' })]);
});

it('forgets undo when the window changes, but not when it stays the same', () => {
  const state = run(start(task('a')), { type: 'move', id: 'a', place: 'fire' });
  expect(run(state, { type: 'go', view: 'sort' })).toBe(state);
  const moved = run(state, { type: 'go', view: 'board' });
  expect(moved).toMatchObject({ view: 'board', message: '', history: { past: [] } });
});

it.each([[1, 'task'], [2, 'tasks']])('finishes a batch of %i on the board', (count, word) => {
  const done = Array.from({ length: count }, (_, i) => task(`d${i}`, { place: 'routine', done: true }));
  const state = run(startApp('batch', [...done, task('a', { place: 'routine' })]), { type: 'finishBatch' });
  expect(state.message).toBe(`Batch finished: ${count} ${word} done.`);
  expect(state.view).toBe('board');
  expect(state.history.tasks).toHaveLength(1);
  expect(run(state, { type: 'undo' }).history.tasks).toHaveLength(count + 1);
});

it('just returns to the board when nothing in the batch is done', () => {
  const state = run(startApp('batch', [task('a', { place: 'routine' })]), { type: 'finishBatch' });
  expect(state).toMatchObject({ view: 'board', message: '', history: { past: [] } });
});

it('adds sample tasks only to an empty app', () => {
  const samples = { type: 'addSamples', tasks: [task('s')] } as const;
  expect(run(startApp(), samples).history.tasks).toHaveLength(1);
  const state = start(task('a'));
  expect(run(state, samples)).toBe(state);
});
