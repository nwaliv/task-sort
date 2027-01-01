/**
 * Runs random sequences of actions and checks the rules that must always hold,
 * to catch combinations that the example tests don't think of. A failure prints
 * the shortest sequence that breaks a rule, and a seed to replay it.
 */
import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { record, startHistory, undo, type History } from './history';
import {
  BOXES, MAX_TITLE, addTask, boxTasks, cleanTitle, clearDone, editTitle, inbox, isDay,
  letGo, moveTask, postponeTask, setDay, setDone, type Tasks,
} from './tasks';

// A few ids only, so that actions often meet the same task.
const id = fc.constantFrom('a', 'b', 'c', 'd', 'e');
const title = fc.oneof(fc.string({ maxLength: 200 }), fc.constantFrom('', '  ', 'Call the bank'));
const day = fc.constantFrom(null, '2027-01-05', '2027-02-30', 'nonsense');
type Action = (tasks: Tasks) => Tasks;

const action: fc.Arbitrary<Action> = fc.oneof(
  fc.tuple(id, title).map(([i, t]): Action => (s) => addTask(s, i, t)),
  fc.tuple(id, title).map(([i, t]): Action => (s) => editTitle(s, i, t)),
  fc.tuple(id, fc.constantFrom('inbox' as const, ...BOXES)).map(([i, p]): Action => (s) => moveTask(s, i, p)),
  fc.tuple(id, day).map(([i, d]): Action => (s) => setDay(s, i, d)),
  fc.tuple(id, fc.boolean()).map(([i, d]): Action => (s) => setDone(s, i, d)),
  id.map((i): Action => (s) => postponeTask(s, i)),
  id.map((i): Action => (s) => letGo(s, i)),
  fc.constantFrom(undefined, ...BOXES).map((b): Action => (s) => clearDone(s, b)),
);

function checkRules(tasks: Tasks) {
  expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
  for (const t of tasks) {
    expect(t.title).not.toBe('');
    expect(cleanTitle(t.title)).toBe(t.title);
    expect(Array.from(t.title).length).toBeLessThanOrEqual(MAX_TITLE);
    expect(t.day === null || isDay(t.day)).toBe(true);
    if (t.place === 'inbox') expect(t.done).toBe(false);
  }
  // Every task appears in exactly one place.
  const shown = [inbox(tasks), ...BOXES.map((box) => boxTasks(tasks, box))].flat();
  expect(shown.map((t) => t.id).sort()).toEqual(tasks.map((t) => t.id).sort());
}

it('keeps every rule through any sequence of actions, and undo reverses all of it', () => {
  fc.assert(
    // Without size 'max', fast-check mostly picks sequences too short to break anything.
    fc.property(fc.array(action, { maxLength: 40, size: 'max' }), (actions) => {
      let history: History = startHistory();
      const seen: Tasks[] = [history.tasks];
      for (const act of actions) {
        const next = record(history, act(history.tasks), 'change');
        if (next !== history) seen.push(next.tasks);
        history = next;
        checkRules(history.tasks);
      }
      for (const expected of seen.reverse()) {
        expect(history.tasks).toEqual(expected);
        history = undo(history);
      }
    }),
    { numRuns: 1000 },
  );
});
