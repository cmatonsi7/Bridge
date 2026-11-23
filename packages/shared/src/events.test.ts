import { describe, expect, it } from 'vitest';
import {
  eventSubmissionSchema,
  filterEvents,
  formatEventDates,
  formatEventPrice,
  isUpcomingEvent,
  splitSubmission,
  type EventDoc,
} from './events.js';

const valid = {
  title: 'Milnerton Charity Golf Day',
  category: 'Golf day' as const,
  sports: ['Golf' as const],
  description: 'An eighteen-hole fourball alliance in aid of the junior development fund. Shotgun start.',
  startDate: '2027-03-14',
  endDate: '',
  startTime: '07:30',
  venue: 'Milnerton Golf Club',
  city: 'Cape Town',
  province: 'Western Cape' as const,
  isFree: false,
  priceZar: 650,
  link: 'https://example.org/entries',
  organiserName: 'Milnerton Golf Club',
  submitterName: 'Rodney Daniels',
  submitterEmail: 'Rodney@Example.ORG',
  submitterPhone: '021 555 0100',
  consent: true as const,
};

const parse = (over: Record<string, unknown> = {}) => eventSubmissionSchema.safeParse({ ...valid, ...over });
const errorFor = (field: string, over: Record<string, unknown>) => {
  const r = parse(over);
  if (r.success) return null;
  return r.error.issues.find((i) => i.path.join('.') === field)?.message ?? null;
};

describe('event submission validation', () => {
  it('accepts a complete submission', () => {
    const r = parse();
    expect(r.success, JSON.stringify(r.success ? [] : r.error.issues)).toBe(true);
  });

  it('normalises the email and phone, and blanks to null', () => {
    const r = parse({ endDate: '', link: '' });
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.submitterEmail).toBe('rodney@example.org');
    expect(r.data.submitterPhone).toBe('0215550100');
    expect(r.data.endDate).toBeNull();
    expect(r.data.link).toBeNull();
  });

  it('requires the consent box', () => {
    expect(parse({ consent: false }).success).toBe(false);
    expect(parse({ consent: undefined }).success).toBe(false);
  });

  it('rejects a link that is not http or https', () => {
    // This string is rendered as an anchor on a public page, from an anonymous submitter.
    expect(errorFor('link', { link: 'javascript:alert(1)' })).toBeTruthy();
    expect(errorFor('link', { link: 'data:text/html,<script>' })).toBeTruthy();
    expect(errorFor('link', { link: 'not a url' })).toBeTruthy();
    expect(parse({ link: 'http://example.org' }).success).toBe(true);
  });

  it('rejects an end date before the start', () => {
    expect(errorFor('endDate', { endDate: '2027-03-13' })).toBeTruthy();
    expect(parse({ endDate: '2027-03-14' }).success).toBe(true);
    expect(parse({ endDate: '2027-03-16' }).success).toBe(true);
  });

  it('insists on a price unless the event is free', () => {
    expect(errorFor('priceZar', { isFree: false, priceZar: null })).toBeTruthy();
    expect(parse({ isFree: true, priceZar: null }).success).toBe(true);
  });

  it('rejects a malformed date or time', () => {
    expect(errorFor('startDate', { startDate: '2027-02-31' })).toBeTruthy();
    expect(errorFor('startDate', { startDate: '14/03/2027' })).toBeTruthy();
    expect(errorFor('startTime', { startTime: '25:00' })).toBeTruthy();
    expect(parse({ startTime: '' }).success).toBe(true);
  });

  it('holds the description to a sensible length', () => {
    expect(errorFor('description', { description: 'Too short' })).toBeTruthy();
    expect(errorFor('description', { description: 'x'.repeat(2001) })).toBeTruthy();
  });

  it('rejects duplicate or unknown sports', () => {
    expect(parse({ sports: ['Golf', 'Golf'] }).success).toBe(false);
    expect(parse({ sports: [] }).success).toBe(false);
    expect(parse({ sports: ['Quidditch'] }).success).toBe(false);
  });
});

describe('splitSubmission', () => {
  const now = '2026-11-22T20:00:00.000Z';

  it('keeps contact details out of the public document', () => {
    const r = parse();
    expect(r.success).toBe(true);
    if (!r.success) return;
    const { event, contact } = splitSubmission(r.data, now);
    const publicText = JSON.stringify(event);
    expect(publicText).not.toContain('rodney@example.org');
    expect(publicText).not.toContain('0215550100');
    expect(publicText).not.toContain('Rodney Daniels');
    expect(contact.submitterEmail).toBe('rodney@example.org');
    expect(contact.submitterPhone).toBe('0215550100');
  });

  it('always starts pending, whatever was submitted', () => {
    const r = parse();
    if (!r.success) throw new Error('fixture invalid');
    const { event } = splitSubmission({ ...r.data, status: 'approved' } as never, now);
    expect(event.status).toBe('pending');
    expect(event.reviewedByUid).toBeNull();
    expect(event.reviewedAt).toBeNull();
    expect(event.createdAt).toBe(now);
  });

  it('drops a price on a free event', () => {
    const r = parse({ isFree: true, priceZar: 650 });
    if (!r.success) throw new Error('fixture invalid');
    expect(splitSubmission(r.data, now).event.priceZar).toBeNull();
  });
});

const event = (over: Partial<EventDoc> = {}): EventDoc => ({
  title: 'Event',
  category: 'Tournament',
  sports: ['Golf'],
  description: 'A description long enough to be realistic for these tests.',
  startDate: '2027-03-14',
  endDate: null,
  startTime: null,
  venue: 'A venue',
  city: 'Cape Town',
  province: 'Western Cape',
  isFree: true,
  priceZar: null,
  link: null,
  organiserName: 'An organiser',
  status: 'approved',
  declineReason: null,
  reviewedByUid: null,
  reviewedAt: null,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
  ...over,
});

describe('listing and formatting', () => {
  it('keeps a one-day event on its own day and drops it after', () => {
    const e = event({ startDate: '2027-03-14' });
    expect(isUpcomingEvent(e, '2027-03-14')).toBe(true);
    expect(isUpcomingEvent(e, '2027-03-15')).toBe(false);
  });

  it('keeps a multi-day event until its last day', () => {
    const e = event({ startDate: '2027-03-14', endDate: '2027-03-16' });
    expect(isUpcomingEvent(e, '2027-03-16')).toBe(true);
    expect(isUpcomingEvent(e, '2027-03-17')).toBe(false);
  });

  it('hides past events and sorts the rest soonest first', () => {
    const items = [
      event({ title: 'Later', startDate: '2027-05-01' }),
      event({ title: 'Past', startDate: '2026-01-01' }),
      event({ title: 'Sooner', startDate: '2027-03-01' }),
    ];
    expect(filterEvents(items, {}, '2027-01-01').map((e) => e.title)).toEqual(['Sooner', 'Later']);
    expect(filterEvents(items, { includePast: true }, '2027-01-01')).toHaveLength(3);
  });

  it('filters by sport, province, category and free text', () => {
    const items = [
      event({ title: 'Golf day', sports: ['Golf'], category: 'Golf day' }),
      event({ title: 'Fun run', sports: ['Athletics'], category: 'Fun run', province: 'Gauteng' }),
    ];
    const today = '2027-01-01';
    expect(filterEvents(items, { sport: 'Golf' }, today)).toHaveLength(1);
    expect(filterEvents(items, { province: 'Gauteng' }, today)).toHaveLength(1);
    expect(filterEvents(items, { category: 'Fun run' }, today)).toHaveLength(1);
    expect(filterEvents(items, { query: 'golf' }, today)).toHaveLength(1);
    expect(filterEvents(items, { query: 'nothing here' }, today)).toHaveLength(0);
  });

  it('formats single, same-month, same-year and cross-year dates', () => {
    expect(formatEventDates({ startDate: '2027-03-14', endDate: null })).toBe('14 Mar 2027');
    expect(formatEventDates({ startDate: '2027-03-14', endDate: '2027-03-14' })).toBe('14 Mar 2027');
    expect(formatEventDates({ startDate: '2027-03-14', endDate: '2027-03-16' })).toBe('14–16 Mar 2027');
    expect(formatEventDates({ startDate: '2027-03-30', endDate: '2027-04-02' })).toBe('30 Mar – 2 Apr 2027');
    expect(formatEventDates({ startDate: '2027-12-30', endDate: '2028-01-02' })).toBe(
      '30 Dec 2027 – 2 Jan 2028',
    );
  });

  it('formats price', () => {
    expect(formatEventPrice({ isFree: true, priceZar: null })).toBe('Free');
    expect(formatEventPrice({ isFree: false, priceZar: 650 })).toBe('R650');
    // en-ZA groups thousands with a non-breaking space, same as listing prices do.
    expect(formatEventPrice({ isFree: false, priceZar: 1650 })).toBe('R1 650');
  });
});
