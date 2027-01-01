import type { Place, Task } from './core/tasks';
import { dayFromNow } from './lib/day';
import { newId } from './lib/id';

const SAMPLES: [title: string, place: Place, daysFromNow?: number][] = [
  ['Renew car insurance before it lapses', 'inbox'],
  ['Reply to the book club invite', 'inbox'],
  ['Book a dentist check-up', 'inbox'],
  ["File last month's receipts", 'inbox'],
  ['Decide on a summer course', 'inbox'],
  ['Use the cinema voucher before it expires', 'inbox'],
  ['Fix the leaking kitchen tap', 'fire'],
  ['Update my CV', 'plan', 4],
  ['Go to the weekend market', 'optional'],
  ['Water the plants', 'routine'],
  ['Clear out email', 'routine'],
  ['Take out the recycling', 'routine'],
];

export function sampleTasks(): Task[] {
  return SAMPLES.map(([title, place, days]) => ({
    id: newId(), title, place, done: false, day: days === undefined ? null : dayFromNow(days),
  }));
}
