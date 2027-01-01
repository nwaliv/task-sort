import { describe, expect, it } from 'vitest';
import {
  MAX_TITLE, addTask, boxTasks, cleanTitle, clearDone, editTitle, inbox, isDay,
  letGo, moveTask, openCount, postponeTask, setDay, setDone,
  type Place, type Task, type Tasks,
} from './tasks';

const task = (id: string, place: Place = 'inbox', rest: Partial<Task> = {}): Task => ({
  id, title: `Task ${id}`, place, day: null, done: false, ...rest,
});
const ids = (tasks: Tasks) => tasks.map((t) => t.id).join(' ');

describe('titles', () => {
  it('trims and collapses whitespace', () => {
    expect(cleanTitle('  Call \n the   bank ')).toBe('Call the bank');
  });
  it('limits the length without splitting an emoji', () => {
    expect(cleanTitle('🔥'.repeat(MAX_TITLE + 5))).toBe('🔥'.repeat(MAX_TITLE));
  });
});

describe('days', () => {
  it.each(['2027-01-31', '2028-02-29'])('accepts %s', (day) => expect(isDay(day)).toBe(true));
  it.each(['', '2027-1-5', '2027-02-29', '2027-13-01', '2027-00-10', 'tomorrow'])(
    'rejects "%s"', (day) => expect(isDay(day)).toBe(false));
});

describe('adding', () => {
  it('puts new tasks at the back of the inbox', () => {
    const tasks = addTask(addTask([], 'a', ' First '), 'b', 'Second');
    expect(ids(inbox(tasks))).toBe('a b');
    expect(tasks[0]).toEqual({ id: 'a', title: 'First', place: 'inbox', day: null, done: false });
  });
  it('ignores a blank title or a repeated id', () => {
    const tasks = [task('a')];
    expect(addTask(tasks, 'b', '   ')).toBe(tasks);
    expect(addTask(tasks, 'a', 'Again')).toBe(tasks);
  });
});

describe('sorting and moving', () => {
  it('moves a task to the end of a box', () => {
    const tasks = moveTask([task('a'), task('b', 'fire')], 'a', 'fire');
    expect(ids(boxTasks(tasks, 'fire'))).toBe('b a');
    expect(inbox(tasks)).toHaveLength(0);
  });
  it('can send a task back to the inbox', () => {
    expect(ids(inbox(moveTask([task('a', 'optional')], 'a', 'inbox')))).toBe('a');
  });
  it('keeps the day when a task leaves Plan and returns', () => {
    let tasks: Tasks = [task('a', 'plan', { day: '2027-02-01' })];
    tasks = moveTask(moveTask(tasks, 'a', 'fire'), 'a', 'plan');
    expect(tasks[0]?.day).toBe('2027-02-01');
  });
  it('ignores done tasks, unknown tasks and the same place', () => {
    const tasks = [task('a', 'fire', { done: true }), task('b', 'plan')];
    expect(moveTask(tasks, 'a', 'plan')).toBe(tasks);
    expect(moveTask(tasks, 'x', 'plan')).toBe(tasks);
    expect(moveTask(tasks, 'b', 'plan')).toBe(tasks);
  });
});

describe('coming back to a task', () => {
  it('sends it to the back of the inbox', () => {
    expect(ids(inbox(postponeTask([task('a'), task('b')], 'a')))).toBe('b a');
  });
  it('ignores the last inbox task, sorted tasks and unknown tasks', () => {
    const tasks = [task('a'), task('b', 'fire')];
    for (const id of ['a', 'b', 'x']) expect(postponeTask(tasks, id)).toBe(tasks);
  });
});

describe('editing', () => {
  it('changes the wording in place', () => {
    const tasks = editTitle([task('a'), task('b')], 'a', ' New  wording ');
    expect(tasks.map((t) => t.title)).toEqual(['New wording', 'Task b']);
  });
  it('ignores blank or unchanged wording, done tasks and unknown tasks', () => {
    const tasks = [task('a'), task('b', 'fire', { done: true })];
    expect(editTitle(tasks, 'a', ' ')).toBe(tasks);
    expect(editTitle(tasks, 'a', 'Task a')).toBe(tasks);
    expect(editTitle(tasks, 'b', 'New')).toBe(tasks);
    expect(editTitle(tasks, 'x', 'New')).toBe(tasks);
  });
});

describe('planning a day', () => {
  it('sets and clears the day', () => {
    const tasks = setDay([task('a', 'plan')], 'a', '2027-02-01');
    expect(tasks[0]?.day).toBe('2027-02-01');
    expect(setDay(tasks, 'a', null)[0]?.day).toBeNull();
  });
  it('ignores impossible or unchanged days, done tasks and tasks outside Plan', () => {
    const tasks = [task('a', 'plan'), task('b', 'fire'), task('c', 'plan', { done: true })];
    expect(setDay(tasks, 'a', '2027-02-30')).toBe(tasks);
    expect(setDay(tasks, 'a', null)).toBe(tasks);
    for (const id of ['b', 'c', 'x']) expect(setDay(tasks, id, '2027-02-01')).toBe(tasks);
  });
});

describe('finishing and letting go', () => {
  it('ticks and unticks a sorted task', () => {
    const done = setDone([task('a', 'fire')], 'a', true);
    expect(done[0]?.done).toBe(true);
    expect(setDone(done, 'a', false)[0]?.done).toBe(false);
  });
  it('ignores inbox tasks, unknown tasks and repeats', () => {
    const tasks = [task('a'), task('b', 'fire')];
    expect(setDone(tasks, 'a', true)).toBe(tasks);
    expect(setDone(tasks, 'x', true)).toBe(tasks);
    expect(setDone(tasks, 'b', false)).toBe(tasks);
  });
  it('removes a task that is let go', () => {
    const tasks = [task('a'), task('b')];
    expect(ids(letGo(tasks, 'a'))).toBe('b');
    expect(letGo(tasks, 'x')).toBe(tasks);
  });
  it('clears done tasks from one box or the whole board', () => {
    const tasks = [task('a', 'fire', { done: true }), task('b', 'routine', { done: true }), task('c', 'routine')];
    expect(ids(clearDone(tasks, 'routine'))).toBe('a c');
    expect(ids(clearDone(tasks))).toBe('c');
    expect(clearDone(tasks, 'plan')).toBe(tasks);
  });
});

describe('the board', () => {
  it('shows Plan by day, undated next and done last', () => {
    const tasks = [
      task('done', 'plan', { done: true, day: '2027-01-01' }), task('undated', 'plan'),
      task('late', 'plan', { day: '2027-03-01' }), task('undated2', 'plan'),
      task('early', 'plan', { day: '2027-02-01' }),
      task('middle', 'plan', { day: '2027-02-15' }), task('early2', 'plan', { day: '2027-02-01' }),
    ];
    expect(ids(boxTasks(tasks, 'plan'))).toBe('early early2 middle late undated undated2 done');
  });
  it('keeps the other boxes in the order they were sorted', () => {
    const tasks = [task('a', 'fire', { day: '2027-03-01' }), task('b', 'fire', { day: '2027-02-01' })];
    expect(ids(boxTasks(tasks, 'fire'))).toBe('a b');
  });
  it('counts only open tasks', () => {
    expect(openCount([task('a', 'fire'), task('b', 'fire', { done: true }), task('c')], 'fire')).toBe(1);
  });
});
