import { describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';
import type { EmailSender, EventContactDoc, EventDoc, OutgoingEmail } from '@sportbridge/shared';
import { HttpError } from '../middleware/errors.js';
import {
  HONEYPOT_FIELD,
  deleteEvent,
  editEvent,
  HoneypotError,
  MAX_SUBMISSIONS_PER_EMAIL_PER_DAY,
  reviewEvent,
  submitEvent,
  type EventsRepoPort,
  type StoredEvent,
} from './events.js';

const submission = (over: Record<string, unknown> = {}) => ({
  title: 'Milnerton Charity Golf Day',
  category: 'Golf day',
  sports: ['Golf'],
  description: 'An eighteen-hole fourball alliance in aid of the junior development fund.',
  startDate: '2027-03-14',
  endDate: '',
  startTime: '07:30',
  venue: 'Milnerton Golf Club',
  city: 'Cape Town',
  province: 'Western Cape',
  isFree: false,
  priceZar: 650,
  link: 'https://example.org/entries',
  organiserName: 'Milnerton Golf Club',
  submitterName: 'Rodney Daniels',
  submitterEmail: 'rodney@example.org',
  submitterPhone: '0215550100',
  consent: true,
  ...over,
});

function fakeRepo(over: Partial<EventsRepoPort> = {}) {
  const events = new Map<string, StoredEvent>();
  const contacts = new Map<string, EventContactDoc>();
  const decisions: unknown[] = [];
  let n = 0;
  const repo: EventsRepoPort = {
    async create(event, contact, fromHash) {
      const id = `evt${++n}`;
      events.set(id, { id, event });
      contacts.set(id, { ...contact, submittedFromHash: fromHash });
      return id;
    },
    async get(id) {
      return events.get(id) ?? null;
    },
    async getContact(id) {
      return contacts.get(id) ?? null;
    },
    async setStatus(id, patch) {
      const cur = events.get(id);
      if (cur) events.set(id, { id, event: { ...cur.event, ...patch } });
    },
    async update(id, patch) {
      const cur = events.get(id);
      if (cur) events.set(id, { id, event: { ...cur.event, ...patch } });
    },
    async remove(id) {
      events.delete(id);
      contacts.delete(id);
    },
    async countRecentFromEmail() {
      return 0;
    },
    async logDecision(entry) {
      decisions.push(entry);
    },
    ...over,
  };
  return { repo, events, contacts, decisions };
}

const admin = { uid: 'staff1', admin: true };

describe('submitEvent', () => {
  it('stores a valid submission as pending', async () => {
    const { repo, events } = fakeRepo();
    const { id } = await submitEvent(repo, submission());
    expect(events.get(id)!.event.status).toBe('pending');
    expect(events.get(id)!.event.title).toBe('Milnerton Charity Golf Day');
  });

  it('ignores a status the submitter tries to set', async () => {
    const { repo, events } = fakeRepo();
    const { id } = await submitEvent(repo, submission({ status: 'approved', reviewedByUid: 'someone' }));
    expect(events.get(id)!.event.status).toBe('pending');
    expect(events.get(id)!.event.reviewedByUid).toBeNull();
  });

  it('keeps contact details out of the public document', async () => {
    const { repo, events, contacts } = fakeRepo();
    const { id } = await submitEvent(repo, submission(), { fromHash: 'abc123' });
    expect(JSON.stringify(events.get(id)!.event)).not.toContain('rodney@example.org');
    expect(contacts.get(id)!.submitterEmail).toBe('rodney@example.org');
    expect(contacts.get(id)!.submittedFromHash).toBe('abc123');
  });

  it('rejects an invalid submission with per-field messages', async () => {
    const { repo } = fakeRepo();
    await expect(submitEvent(repo, submission({ title: '', description: 'short' }))).rejects.toBeInstanceOf(
      ZodError,
    );
  });

  it('refuses a link that is not http(s)', async () => {
    const { repo } = fakeRepo();
    await expect(submitEvent(repo, submission({ link: 'javascript:alert(1)' }))).rejects.toBeInstanceOf(
      ZodError,
    );
  });

  it('throws HoneypotError when the hidden field is filled, and stores nothing', async () => {
    const { repo, events } = fakeRepo();
    await expect(
      submitEvent(repo, { ...submission(), [HONEYPOT_FIELD]: 'http://spam.example' }),
    ).rejects.toBeInstanceOf(HoneypotError);
    expect(events.size).toBe(0);
  });

  it('stops one address flooding the queue', async () => {
    const { repo } = fakeRepo({
      async countRecentFromEmail() {
        return MAX_SUBMISSIONS_PER_EMAIL_PER_DAY;
      },
    });
    await expect(submitEvent(repo, submission())).rejects.toMatchObject({ status: 429 });
  });

  it('counts only the last day against that limit', async () => {
    const since: string[] = [];
    const { repo } = fakeRepo({
      async countRecentFromEmail(_email, sinceIso) {
        since.push(sinceIso);
        return 0;
      },
    });
    const now = new Date('2026-11-22T20:00:00.000Z');
    await submitEvent(repo, submission(), { now });
    expect(since[0]).toBe('2026-11-21T20:00:00.000Z');
  });
});

describe('reviewEvent', () => {
  const seed = async () => {
    const f = fakeRepo();
    const { id } = await submitEvent(f.repo, submission());
    return { ...f, id };
  };

  it('refuses anybody who is not staff', async () => {
    const { repo, id } = await seed();
    await expect(
      reviewEvent(repo, { uid: 'u1', admin: false }, id, { decision: 'approved' }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('approves, records the reviewer, and logs the decision', async () => {
    const { repo, events, decisions, id } = await seed();
    await reviewEvent(repo, admin, id, { decision: 'approved' });
    const e = events.get(id)!.event as EventDoc;
    expect(e.status).toBe('approved');
    expect(e.reviewedByUid).toBe('staff1');
    expect(e.reviewedAt).toBeTruthy();
    expect(e.declineReason).toBeNull();
    expect(decisions).toHaveLength(1);
    expect(decisions[0]).toMatchObject({ decision: 'approved', byUid: 'staff1', eventId: id });
  });

  it('requires a reason to decline, and keeps it off the public document only as text', async () => {
    const { repo, events, id } = await seed();
    await expect(reviewEvent(repo, admin, id, { decision: 'declined' })).rejects.toMatchObject({
      status: 422,
    });
    expect(events.get(id)!.event.status).toBe('pending');
    await reviewEvent(repo, admin, id, { decision: 'declined', reason: 'No venue address given' });
    expect(events.get(id)!.event.status).toBe('declined');
    expect(events.get(id)!.event.declineReason).toBe('No venue address given');
  });

  it('will not review the same event twice', async () => {
    const { repo, id } = await seed();
    await reviewEvent(repo, admin, id, { decision: 'approved' });
    await expect(reviewEvent(repo, admin, id, { decision: 'declined', reason: 'x' })).rejects.toMatchObject({
      status: 409,
    });
  });

  it('404s on an unknown event', async () => {
    const { repo } = await seed();
    await expect(reviewEvent(repo, admin, 'nope', { decision: 'approved' })).rejects.toBeInstanceOf(
      HttpError,
    );
  });

  it('rejects a decision that is neither approve nor decline', async () => {
    const { repo, id } = await seed();
    await expect(reviewEvent(repo, admin, id, { decision: 'deleted' as never })).rejects.toMatchObject({
      status: 400,
    });
  });

  it('emails the submitter on approval', async () => {
    const { repo, id } = await seed();
    const sent: OutgoingEmail[] = [];
    const sender: EmailSender = {
      async send(email) {
        sent.push(email);
      },
    };
    await reviewEvent(repo, admin, id, { decision: 'approved' }, { sender, siteUrl: 'https://sb.test/' });
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]!.to).toBe('rodney@example.org');
    expect(sent[0]!.subject).toMatch(/live/i);
    expect(sent[0]!.text).toContain('https://sb.test/events');
  });

  it('emails the reason on decline', async () => {
    const { repo, id } = await seed();
    const sent: OutgoingEmail[] = [];
    await reviewEvent(
      repo,
      admin,
      id,
      { decision: 'declined', reason: 'The venue address is missing' },
      {
        sender: {
          async send(email) {
            sent.push(email);
          },
        },
        siteUrl: 'https://sb.test',
      },
    );
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]!.text).toContain('The venue address is missing');
  });

  it('still records the decision when the email fails', async () => {
    const { repo, events, id } = await seed();
    const sender: EmailSender = {
      async send() {
        throw new Error('Resend is down');
      },
    };
    await expect(reviewEvent(repo, admin, id, { decision: 'approved' }, { sender })).resolves.toEqual({
      ok: true,
    });
    expect(events.get(id)!.event.status).toBe('approved');
  });
});

describe('the per-address cap never breaks submission', () => {
  it('lets the event through when the counter cannot be read', async () => {
    // The counter is a spam guard sitting behind a per-IP limiter. If it fails, a real organiser
    // losing their event is worse than one extra submission getting through.
    const { repo, events } = fakeRepo({
      async countRecentFromEmail() {
        throw new Error('FAILED_PRECONDITION: the query requires an index');
      },
    });
    const { id } = await submitEvent(repo, submission());
    expect(events.get(id)!.event.status).toBe('pending');
  });

  it('still refuses once the cap is reached', async () => {
    const { repo } = fakeRepo({
      async countRecentFromEmail() {
        return MAX_SUBMISSIONS_PER_EMAIL_PER_DAY;
      },
    });
    await expect(submitEvent(repo, submission())).rejects.toMatchObject({ status: 429 });
  });
});

describe('editEvent', () => {
  const seed = async () => {
    const f = fakeRepo();
    const { id } = await submitEvent(f.repo, submission());
    return { ...f, id };
  };
  const edit = (over: Record<string, unknown> = {}) => {
    const { submitterName, submitterEmail, submitterPhone, consent, ...rest } = submission();
    return { ...rest, ...over };
  };

  it('refuses anybody who is not staff', async () => {
    const { repo, id } = await seed();
    await expect(editEvent(repo, { uid: 'u1', admin: false }, id, edit())).rejects.toMatchObject({
      status: 403,
    });
  });

  it('saves a corrected venue and logs the edit', async () => {
    const { repo, events, decisions, id } = await seed();
    await editEvent(repo, admin, id, edit({ venue: 'Atlantic Beach Golf Club' }));
    expect(events.get(id)!.event.venue).toBe('Atlantic Beach Golf Club');
    expect(decisions[0]).toMatchObject({ decision: 'edited', byUid: 'staff1' });
  });

  it('cannot be used to publish an event or rewrite who sent it', async () => {
    const { repo, events, contacts, id } = await seed();
    await editEvent(repo, admin, id, edit({ status: 'approved', submitterEmail: 'someone@else.test' }));
    expect(events.get(id)!.event.status).toBe('pending');
    expect(contacts.get(id)!.submitterEmail).toBe('rodney@example.org');
  });

  it('rejects an invalid edit', async () => {
    const { repo, events, id } = await seed();
    const before = events.get(id)!.event.title;
    await expect(editEvent(repo, admin, id, edit({ title: '' }))).rejects.toBeInstanceOf(ZodError);
    expect(events.get(id)!.event.title).toBe(before);
  });

  it('drops the price when an event is made free', async () => {
    const { repo, events, id } = await seed();
    await editEvent(repo, admin, id, edit({ isFree: true, priceZar: 650 }));
    expect(events.get(id)!.event.priceZar).toBeNull();
  });

  it('404s on an unknown event', async () => {
    const { repo } = await seed();
    await expect(editEvent(repo, admin, 'nope', edit())).rejects.toMatchObject({ status: 404 });
  });
});

describe('deleteEvent', () => {
  const seed = async () => {
    const f = fakeRepo();
    const { id } = await submitEvent(f.repo, submission());
    return { ...f, id };
  };

  it('refuses anybody who is not staff', async () => {
    const { repo, events, id } = await seed();
    await expect(deleteEvent(repo, { uid: 'u1', admin: false }, id)).rejects.toMatchObject({ status: 403 });
    expect(events.has(id)).toBe(true);
  });

  it('removes the event and the contact record together', async () => {
    const { repo, events, contacts, decisions, id } = await seed();
    await deleteEvent(repo, admin, id);
    expect(events.has(id)).toBe(false);
    expect(contacts.has(id)).toBe(false);
    expect(decisions[0]).toMatchObject({ decision: 'deleted', byUid: 'staff1' });
  });

  it('emails the organiser when a reason is given', async () => {
    const { repo, id } = await seed();
    const sent: OutgoingEmail[] = [];
    await deleteEvent(
      repo,
      admin,
      id,
      { reason: 'The venue asked us to take it down' },
      {
        sender: {
          async send(e) {
            sent.push(e);
          },
        },
        siteUrl: 'https://sb.test',
      },
    );
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]!.to).toBe('rodney@example.org');
    expect(sent[0]!.text).toContain('The venue asked us to take it down');
  });

  it('says nothing to a spammer when no reason is given', async () => {
    const { repo, id } = await seed();
    const sent: OutgoingEmail[] = [];
    await deleteEvent(
      repo,
      admin,
      id,
      {},
      {
        sender: {
          async send(e) {
            sent.push(e);
          },
        },
      },
    );
    await new Promise((r) => setTimeout(r, 20));
    expect(sent).toHaveLength(0);
  });

  it('404s on an unknown event', async () => {
    const { repo } = await seed();
    await expect(deleteEvent(repo, admin, 'nope')).rejects.toMatchObject({ status: 404 });
  });
});
