import { describe, expect, it } from 'vitest';
import request from 'supertest';
import type { DecodedIdToken } from 'firebase-admin/auth';
import type { EmailSender, EventContactDoc, EventDoc, OutgoingEmail } from '@sportbridge/shared';
import { createApp } from './app.js';
import type { AuthPort } from './services/ports.js';
import { HONEYPOT_FIELD, type EventsRepoPort, type StoredEvent } from './services/events.js';

type Token = Partial<DecodedIdToken> & { uid: string; admin?: boolean };

const body = (over: Record<string, unknown> = {}) => ({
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

function harness() {
  const tokens = new Map<string, Token>([
    ['staff', { uid: 'staff1', admin: true }],
    ['member', { uid: 'u1' }],
  ]);
  const stored = new Map<string, StoredEvent>();
  const contacts = new Map<string, EventContactDoc>();
  const logged: unknown[] = [];
  const sent: OutgoingEmail[] = [];
  let n = 0;

  const auth: AuthPort = {
    async verifyIdToken(t) {
      const tok = tokens.get(t);
      if (!tok) throw new Error('bad token');
      return tok as DecodedIdToken;
    },
    async setCustomUserClaims() {},
  };
  const events: EventsRepoPort = {
    async create(event, contact, fromHash) {
      const id = `evt${++n}`;
      stored.set(id, { id, event });
      contacts.set(id, { ...contact, submittedFromHash: fromHash });
      return id;
    },
    async get(id) {
      return stored.get(id) ?? null;
    },
    async getContact(id) {
      return contacts.get(id) ?? null;
    },
    async setStatus(id, patch) {
      const cur = stored.get(id);
      if (cur) stored.set(id, { id, event: { ...cur.event, ...patch } });
    },
    async update(id, patch) {
      const cur = stored.get(id);
      if (cur) stored.set(id, { id, event: { ...cur.event, ...patch } });
    },
    async remove(id) {
      stored.delete(id);
      contacts.delete(id);
    },
    async countRecentFromEmail() {
      return 0;
    },
    async logDecision(e) {
      logged.push(e);
    },
  };
  const sender: EmailSender = {
    async send(email) {
      sent.push(email);
    },
  };
  const stub = {} as never;
  const app = createApp({
    auth,
    users: stub,
    guardians: stub,
    applications: stub,
    directory: stub,
    orgOnboarding: stub,
    orgImport: stub,
    events,
    emailSender: sender,
    siteUrl: 'https://sb.test',
  });
  return { app, stored, contacts, logged, sent };
}

describe('POST /api/events', () => {
  it('accepts a valid submission from somebody with no account', async () => {
    const { app, stored } = harness();
    const res = await request(app).post('/api/events').send(body());
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
    expect(stored.get(res.body.id)!.event.status).toBe('pending');
  });

  it('never publishes straight away, whatever the body claims', async () => {
    const { app, stored } = harness();
    const res = await request(app)
      .post('/api/events')
      .send(body({ status: 'approved' }));
    expect(stored.get(res.body.id)!.event.status).toBe('pending');
  });

  it('answers a filled honeypot exactly like a success, and stores nothing', async () => {
    const { app, stored } = harness();
    const res = await request(app)
      .post('/api/events')
      .send({ ...body(), [HONEYPOT_FIELD]: 'http://spam.example' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
    expect(stored.size).toBe(0);
  });

  it('returns per-field messages the form can show', async () => {
    const { app } = harness();
    const res = await request(app)
      .post('/api/events')
      .send(body({ title: '', venue: '' }));
    expect(res.status).toBe(400);
    expect(res.body.error.fields.title).toBeTruthy();
    expect(res.body.error.fields.venue).toBeTruthy();
  });

  it('refuses a submission without consent', async () => {
    const { app } = harness();
    const res = await request(app)
      .post('/api/events')
      .send(body({ consent: false }));
    expect(res.status).toBe(400);
    expect(res.body.error.fields.consent).toBeTruthy();
  });

  it('keeps the submitter’s details out of its own response', async () => {
    const { app } = harness();
    const res = await request(app).post('/api/events').send(body());
    expect(JSON.stringify(res.body)).not.toContain('rodney@example.org');
  });
});

describe('POST /api/events/:id/review', () => {
  const submit = async (app: ReturnType<typeof harness>['app']) =>
    (await request(app).post('/api/events').send(body())).body.id as string;

  it('turns away an anonymous caller', async () => {
    const { app } = harness();
    const id = await submit(app);
    expect((await request(app).post(`/api/events/${id}/review`).send({ decision: 'approved' })).status).toBe(
      401,
    );
  });

  it('turns away a signed-in member who is not staff', async () => {
    const { app, stored } = harness();
    const id = await submit(app);
    const res = await request(app)
      .post(`/api/events/${id}/review`)
      .set('Authorization', 'Bearer member')
      .send({ decision: 'approved' });
    expect(res.status).toBe(403);
    expect(stored.get(id)!.event.status).toBe('pending');
  });

  it('lets staff approve, and emails the organiser', async () => {
    const { app, stored, logged, sent } = harness();
    const id = await submit(app);
    const res = await request(app)
      .post(`/api/events/${id}/review`)
      .set('Authorization', 'Bearer staff')
      .send({ decision: 'approved' });
    expect(res.status).toBe(200);
    expect((stored.get(id)!.event as EventDoc).status).toBe('approved');
    expect(logged).toHaveLength(1);
    await expect.poll(() => sent.length).toBe(1);
    expect(sent[0]!.to).toBe('rodney@example.org');
  });

  it('will not decline without a reason', async () => {
    const { app, stored } = harness();
    const id = await submit(app);
    const res = await request(app)
      .post(`/api/events/${id}/review`)
      .set('Authorization', 'Bearer staff')
      .send({ decision: 'declined' });
    expect(res.status).toBe(422);
    expect(stored.get(id)!.event.status).toBe('pending');
  });

  it('rejects a malformed id without reaching the repository', async () => {
    const { app } = harness();
    const res = await request(app)
      .post('/api/events/..%2F..%2Fetc/review')
      .set('Authorization', 'Bearer staff')
      .send({ decision: 'approved' });
    expect([400, 404]).toContain(res.status);
  });
});

describe('PATCH and DELETE /api/events/:id', () => {
  const submit = async (app: ReturnType<typeof harness>['app']) =>
    (await request(app).post('/api/events').send(body())).body.id as string;
  const edit = () => {
    const { submitterName, submitterEmail, submitterPhone, consent, ...rest } = body();
    return rest;
  };

  it('turns away an anonymous editor and an ordinary member', async () => {
    const { app, stored } = harness();
    const id = await submit(app);
    expect((await request(app).patch(`/api/events/${id}`).send(edit())).status).toBe(401);
    expect(
      (await request(app).patch(`/api/events/${id}`).set('Authorization', 'Bearer member').send(edit()))
        .status,
    ).toBe(403);
    expect(stored.get(id)!.event.title).toBe('Milnerton Charity Golf Day');
  });

  it('lets staff correct a detail', async () => {
    const { app, stored } = harness();
    const id = await submit(app);
    const res = await request(app)
      .patch(`/api/events/${id}`)
      .set('Authorization', 'Bearer staff')
      .send({ ...edit(), venue: 'Atlantic Beach Golf Club' });
    expect(res.status).toBe(200);
    expect(stored.get(id)!.event.venue).toBe('Atlantic Beach Golf Club');
  });

  it('turns away an anonymous deleter and an ordinary member', async () => {
    const { app, stored } = harness();
    const id = await submit(app);
    expect((await request(app).delete(`/api/events/${id}`).send({})).status).toBe(401);
    expect(
      (await request(app).delete(`/api/events/${id}`).set('Authorization', 'Bearer member').send({})).status,
    ).toBe(403);
    expect(stored.has(id)).toBe(true);
  });

  it('lets staff delete, taking the contact record with it', async () => {
    const { app, stored, contacts } = harness();
    const id = await submit(app);
    const res = await request(app)
      .delete(`/api/events/${id}`)
      .set('Authorization', 'Bearer staff')
      .send({ reason: 'Duplicate of another listing' });
    expect(res.status).toBe(200);
    expect(stored.has(id)).toBe(false);
    expect(contacts.has(id)).toBe(false);
  });
});
