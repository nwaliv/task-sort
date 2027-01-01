import type { Box } from './core/tasks';

/** All the wording for the four boxes, in one place. */
export const BOX_TEXT: Record<Box, {
  name: string; question: string; action: string; position: string; empty: string;
}> = {
  fire: {
    name: 'Fire',
    question: "Will there be real trouble if this isn't done soon?",
    action: 'Do it now',
    position: 'Urgent and important',
    empty: 'Nothing on fire.',
  },
  plan: {
    name: 'Plan',
    question: 'Does it matter, but can it wait a while?',
    action: 'Give it a day',
    position: 'Important, not urgent',
    empty: 'Nothing to plan yet.',
  },
  optional: {
    name: 'Optional',
    question: "Is time running out, but it's fine if you miss it?",
    action: 'Do it only if you want to',
    position: 'Urgent, less important',
    empty: 'Nothing here to choose from.',
  },
  routine: {
    name: 'Routine',
    question: 'Is it small upkeep you could do alongside other jobs?',
    action: 'Save it for a batch',
    position: 'Less important, not urgent',
    empty: 'No upkeep waiting.',
  },
};
