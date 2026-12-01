/**
 * How a closing date reads to someone deciding whether to act today.
 *
 * A date alone ("Closes 15 Dec 2026") makes the reader do the arithmetic. A countdown does it
 * for them, and turns amber once the window is short enough to matter.
 */
export type Deadline = { text: string; tone: 'open' | 'soon' | 'closed' };

/** `today` is injectable so tests don't depend on the day they run. */
export function deadlineLabel(iso: string, today = new Date()): Deadline {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return { text: 'No closing date', tone: 'open' };
  // Compare whole days in UTC: a deadline is a calendar date, not an instant.
  const end = Date.UTC(y, m - 1, d);
  const now = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const days = Math.round((end - now) / 86400000);
  if (days < 0) return { text: 'Closed', tone: 'closed' };
  if (days === 0) return { text: 'Closes today', tone: 'soon' };
  if (days === 1) return { text: 'Closes tomorrow', tone: 'soon' };
  if (days <= 14) return { text: `${days} days left`, tone: 'soon' };
  return { text: `${days} days left`, tone: 'open' };
}
