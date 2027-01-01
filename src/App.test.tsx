// @vitest-environment jsdom
/** Drives the whole app the way a user would, finding things by what they say. */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { App } from './App';

const user = userEvent.setup();
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const status = () => screen.getByRole('status').textContent;
const box = (name: string) => within(screen.getByRole('region', { name }));
const go = async (link: string | RegExp, heading: string | RegExp) => {
  await user.click(screen.getByRole('link', { name: link }));
  await screen.findByRole('heading', { name: heading, level: 2 });
};
const dump = async (...titles: string[]) => {
  for (const title of titles) await user.type(screen.getByLabelText('New task'), `${title}{Enter}`);
};

it('takes a brain dump from home through to a finished batch', async () => {
  render(<App />);
  await user.keyboard('Fix tap{Enter}Water plants{Enter}'); // Home is ready to type straight away.
  expect(screen.getByRole('link', { name: '2 tasks in your inbox' })).toBeTruthy();

  await go('Start sorting', 'Fix tap');
  await user.click(button(/^Fire/));
  expect(screen.getByText('Last one in your inbox')).toBeTruthy();
  await user.click(button(/^Routine/));
  expect(screen.getByRole('heading', { name: 'Your inbox is empty' })).toBeTruthy();

  await go('Home', "What's on your mind?");
  expect(screen.queryByText(/in your inbox/)).toBeNull();
  await go('1 in Fire', 'Board');
  await go('Start a batch', 'Routine batch');
  await user.click(screen.getByLabelText('Water plants'));
  expect(screen.getByText('1 of 1 done')).toBeTruthy();
  await user.click(button('Finish batch'));
  expect(screen.getByRole('heading', { name: 'Board' })).toBeTruthy();
  await waitFor(() => expect(window.location.hash).toBe('#board'));
  expect(status()).toBe('Batch finished: 1 task done.'); // Still there once the address has caught up.
  await user.click(button('Undo'));
  expect(box('Routine').getByText('Water plants')).toBeTruthy();
});

it('sorts with the keyboard, but not while typing', async () => {
  render(<App />);
  await dump('One', 'Two');
  await go('Sort', 'One');
  await user.keyboard('1');
  expect(status()).toBe('“One” is in Fire.');
  await user.type(screen.getByLabelText('New task'), '2');
  expect(screen.getByRole('heading', { name: 'Two' })).toBeTruthy();
});

it('comes back to a task, lets one go and undoes it', async () => {
  render(<App />);
  await dump('One', 'Two');
  await go('Sort', 'One');
  await user.click(button('Come back to it'));
  await user.click(button('Let it go'));
  expect(screen.getByRole('heading', { name: 'One' })).toBeTruthy();
  await user.click(button('Undo'));
  expect(screen.getByRole('heading', { name: 'Two' })).toBeTruthy();
});

it('asks for a day after Plan and shows it on the board', async () => {
  render(<App />);
  await dump('Trip');
  await go('Sort', 'Trip');
  await user.click(button(/^Plan/));
  const year = new Date().getFullYear();
  fireEvent.change(screen.getByLabelText('Which day?'), { target: { value: `${year}-02-01` } });
  await go('Board', 'Board');
  expect(box('Plan').getByText(/1 Feb$/)).toBeTruthy();
});

it('edits in the inbox: Enter saves, Escape cancels, clicking away saves', async () => {
  render(<App />);
  await dump('Cal bank', 'Other');
  await go(/^Inbox/, 'Inbox');
  await user.click(button('Edit Cal bank'));
  await user.keyboard('Call bank{Enter}');
  expect(document.activeElement).toBe(button('Edit Call bank'));
  await user.click(button('Edit Call bank'));
  await user.keyboard('Nope{Escape}');
  expect(status()).toBe('Changed to “Call bank”.');
  await user.click(button('Edit Call bank'));
  await user.keyboard('Call the bank');
  await user.click(button('Let go of Other')); // The same click saves the edit and works.
  expect(button('Edit Call the bank')).toBeTruthy();
  expect(screen.queryByText('Other')).toBeNull();
});

it('shows board actions only for the selected task', async () => {
  render(<App />);
  await user.click(button('Try it with sample tasks'));
  await go('Board', 'Board');
  expect(screen.queryByRole('combobox')).toBeNull();
  await user.click(button('Fix the leaking kitchen tap'));
  await user.click(button('Water the plants'));
  expect(screen.getAllByRole('combobox')).toHaveLength(1);

  await user.click(button('Edit Water the plants'));
  await user.keyboard('Water the herbs{Enter}');
  expect(document.activeElement).toBe(button('Edit Water the herbs'));

  await user.selectOptions(screen.getByLabelText('Move Water the herbs'), 'Fire');
  expect(box('Fire').getByText('Water the herbs')).toBeTruthy();
  expect(screen.queryByRole('combobox')).toBeNull();
});

it('ticks, unticks and clears tasks on the board', async () => {
  render(<App />);
  await user.click(button('Try it with sample tasks'));
  await go('Board', 'Board');
  expect(screen.queryByRole('button', { name: 'Clear done tasks' })).toBeNull();
  await user.click(screen.getByLabelText('Mark Update my CV done'));
  await user.click(screen.getByLabelText('Update my CV'));
  expect(status()).toBe('“Update my CV” is open again.');
  await user.click(screen.getByLabelText('Mark Update my CV done'));
  await user.click(button('Clear done tasks'));
  expect(box('Plan').getByText('Nothing to plan yet.')).toBeTruthy();
});

it('shows the add bar only where it helps, and keeps half-typed text', async () => {
  render(<App />);
  await dump('One');
  await user.type(screen.getByLabelText('New task'), 'Half an id');
  await go('Board', 'Board');
  expect(screen.queryByLabelText('New task')).toBeNull();
  await go('Sort', 'One');
  expect(screen.getByLabelText<HTMLInputElement>('New task').value).toBe('Half an id');
});

it('keeps keyboard focus in the window when the focused button goes away', async () => {
  render(<App />);
  await dump('One');
  await go(/^Inbox/, 'Inbox');
  await user.click(button('Let go of One'));
  expect(document.activeElement?.className).toContain('window');
});

it('opens the window named in the address, and Home for anything unknown', () => {
  window.location.hash = 'board';
  const { unmount } = render(<App />);
  expect(screen.getByRole('heading', { name: 'Board' })).toBeTruthy();
  unmount();
  window.location.hash = 'nowhere';
  render(<App />);
  expect(screen.getByRole('heading', { name: "What's on your mind?" })).toBeTruthy();
});
