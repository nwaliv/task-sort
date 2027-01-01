/** Today, or a number of days from now, as a local YYYY-MM-DD. */
export function dayFromNow(days = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "Mon, 1 Feb", with the year added when it isn't this year. */
export function formatDay(day: string): string {
  const date = new Date(`${day}T00:00`);
  return date.toLocaleDateString('en-IE', {
    weekday: 'short', day: 'numeric', month: 'short',
    ...(date.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
  });
}
