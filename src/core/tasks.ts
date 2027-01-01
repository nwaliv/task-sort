/**
 * The task rules. Every function is pure: it takes the current list and returns
 * the next one. When an action isn't allowed or changes nothing, it returns the
 * same array, so callers can tell with `===` that nothing happened.
 */

export const BOXES = ['fire', 'plan', 'optional', 'routine'] as const;
export type Box = (typeof BOXES)[number];
export type Place = 'inbox' | Box;

export interface Task {
  readonly id: string;
  readonly title: string;
  readonly place: Place;
  /** Local calendar day as YYYY-MM-DD. Shown only while the task is in Plan. */
  readonly day: string | null;
  /** Only sorted tasks can be done. An inbox task never is. */
  readonly done: boolean;
}

export type Tasks = readonly Task[];

export const MAX_TITLE = 140;

/** Trims, collapses runs of whitespace and limits the length. */
export function cleanTitle(raw: string): string {
  const title = raw.trim().replace(/\s+/g, ' ');
  // Array.from counts whole characters, so an emoji is never cut in half.
  return Array.from(title).slice(0, MAX_TITLE).join('').trimEnd();
}

/** True for a real calendar day, so 2027-02-30 is rejected. */
export function isDay(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// Actions

/** Adds a task to the back of the inbox. The caller supplies a unique id. */
export function addTask(tasks: Tasks, id: string, rawTitle: string): Tasks {
  const title = cleanTitle(rawTitle);
  if (!title || find(tasks, id)) return tasks;
  return [...tasks, { id, title, place: 'inbox', day: null, done: false }];
}

/**
 * Puts an open task at the end of another place. Used for sorting from the
 * inbox and for "Move to" on the board. A day is kept when a task leaves Plan,
 * so moving it back restores the day.
 */
export function moveTask(tasks: Tasks, id: string, place: Place): Tasks {
  const task = find(tasks, id);
  if (!task || task.done || task.place === place) return tasks;
  return [...without(tasks, id), { ...task, place }];
}

/** "Come back to it": sends an inbox task to the back of the inbox. */
export function postponeTask(tasks: Tasks, id: string): Tasks {
  const task = find(tasks, id);
  if (!task || task.place !== 'inbox' || inbox(tasks).at(-1) === task) return tasks;
  return [...without(tasks, id), task];
}

/** Changes the wording of an open task. Blank wording is ignored. */
export function editTitle(tasks: Tasks, id: string, rawTitle: string): Tasks {
  const title = cleanTitle(rawTitle);
  const task = find(tasks, id);
  if (!task || task.done || !title || title === task.title) return tasks;
  return replace(tasks, { ...task, title });
}

/** Sets or clears (with null) the day of an open Plan task. */
export function setDay(tasks: Tasks, id: string, day: string | null): Tasks {
  const task = find(tasks, id);
  if (!task || task.place !== 'plan' || task.done || task.day === day) return tasks;
  if (day !== null && !isDay(day)) return tasks;
  return replace(tasks, { ...task, day });
}

/** Ticks or unticks a sorted task. */
export function setDone(tasks: Tasks, id: string, done: boolean): Tasks {
  const task = find(tasks, id);
  if (!task || task.place === 'inbox' || task.done === done) return tasks;
  return replace(tasks, { ...task, done });
}

/** "Let it go": removes a task without marking it done. */
export function letGo(tasks: Tasks, id: string): Tasks {
  return find(tasks, id) ? without(tasks, id) : tasks;
}

/** Removes done tasks, from one box or from the whole board. */
export function clearDone(tasks: Tasks, box?: Box): Tasks {
  const kept = tasks.filter((task) => !(task.done && (!box || task.place === box)));
  return kept.length === tasks.length ? tasks : kept;
}

// Views

/** Inbox tasks, oldest first. The first one is next to sort. */
export function inbox(tasks: Tasks): Tasks {
  return tasks.filter((task) => task.place === 'inbox');
}

/** A box as the board shows it: open tasks first, and Plan by day with undated last. */
export function boxTasks(tasks: Tasks, box: Box): Tasks {
  return tasks
    .filter((task) => task.place === box)
    .sort((a, b) => Number(a.done) - Number(b.done) || (box === 'plan' ? compareDays(a, b) : 0));
}

/** Unfinished tasks in a box, such as the "2 in Fire" count on the home window. */
export function openCount(tasks: Tasks, box: Box): number {
  return tasks.filter((task) => task.place === box && !task.done).length;
}

// Helpers

function find(tasks: Tasks, id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

function without(tasks: Tasks, id: string): Tasks {
  return tasks.filter((task) => task.id !== id);
}

function replace(tasks: Tasks, next: Task): Tasks {
  return tasks.map((task) => (task.id === next.id ? next : task));
}

function compareDays(a: Task, b: Task): number {
  if (a.day === b.day) return 0;
  if (a.day === null) return 1;
  if (b.day === null) return -1;
  return a.day < b.day ? -1 : 1;
}
