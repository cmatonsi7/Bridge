import { describe, expect, it } from 'vitest';
import request from 'supertest';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { renderAccountEmail, type OutgoingEmail } from '@sportbridge/shared';
import { createApp } from './app.js';
import type { AuthPort } from './services/ports.js';

function harness(live = true) {
  const tokens: Record<string, Partial<DecodedIdToken>> = {
    new: { uid: 'u1', email: 'thandi@example.org', name: 'Thandi Mokoena', email_verified: false },
    done: { uid: 'u2', email: 'done@example.org', email_verified: true },
  };
  const auth: AuthPort = {
    async verifyIdToken(t) {
      if (!tokens[t]) throw new Error('bad');
      return tokens[t] as DecodedIdToken;
    },
    async setCustomUserClaims() {},
  };
  const sent: OutgoingEmail[] = [];
  const calls: string[] = [];
  const stub = {} as never;
  const profiles: Record<string, { firstName: string } | null> = {
    u1: { firstName: 'Thandi' },
    u9: { firstName: 'Lebo' },
  };
  const app = createApp({
    auth,
    users: { getUser: async (uid: string) => profiles[uid] ?? null } as never,
    guardians: stub,
    applications: stub,
    directory: stub,
    orgOnboarding: stub,
    orgImport: stub,
    siteUrl: 'https://sportbridge.co.za',
    accountEmails: {
      live,
      sender: { send: async (m) => void sent.push(m) },
      links: {
        async verificationLink(email, url) {
          calls.push(`verify ${email} ${url}`);
          return 'https://auth.example/verify?code=abc';
        },
        async passwordResetLink(email, url) {
          calls.push(`reset ${email} ${url}`);
          if (email === 'thandi@example.org')
            return { link: 'https://auth.example/reset?code=xyz', name: 'Child', uid: 'u9' };
          // Signed up before profiles existed: there is no users/{uid} doc to read a first name from.
          if (email === 'noprofile@example.org')
            return { link: 'https://auth.example/reset?code=old', name: 'Mandla Dube', uid: 'u404' };
          return null;
        },
      },
    },
  });
  return { app, sent, calls };
}

describe('branded account emails', () => {
  it('sends the welcome email with the Firebase link, back to the verify page', async () => {
    const h = harness();
    const r = await request(h.app)
      .post('/api/account-emails/verification')
      .set('Authorization', 'Bearer new');
    expect(r.status).toBe(200);
    expect(h.calls).toEqual(['verify thandi@example.org https://sportbridge.co.za/verify-email']);
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.to).toBe('thandi@example.org');
    expect(h.sent[0]!.subject).toMatch(/Welcome to SportBridge/);
    expect(h.sent[0]!.html).toContain('https://auth.example/verify?code=abc');
    expect(h.sent[0]!.html).toContain('Hi Thandi,');
  });

  it('needs a signed-in user and skips people who are already verified', async () => {
    const h = harness();
    expect((await request(h.app).post('/api/account-emails/verification')).status).toBe(401);
    const r = await request(h.app)
      .post('/api/account-emails/verification')
      .set('Authorization', 'Bearer done');
    expect(r.body).toEqual({ sent: false, alreadyVerified: true });
    expect(h.sent).toHaveLength(0);
  });

  it('sends a reset email to a real account and answers the same for an unknown one', async () => {
    const h = harness();
    const a = await request(h.app)
      .post('/api/account-emails/password-reset')
      .send({ email: ' Thandi@Example.org ' });
    const b = await request(h.app)
      .post('/api/account-emails/password-reset')
      .send({ email: 'nobody@example.org' });
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(a.body).toEqual(b.body);
    expect(h.sent).toHaveLength(1);
    expect(h.sent[0]!.to).toBe('thandi@example.org');
    expect(h.sent[0]!.html).toContain('https://auth.example/reset?code=xyz');
    expect(h.calls[0]).toBe('reset thandi@example.org https://sportbridge.co.za/sign-in');
  });

  it("greets people by the first name on their profile, not Firebase's display name", async () => {
    const h = harness();
    await request(h.app).post('/api/account-emails/password-reset').send({ email: 'thandi@example.org' });
    // The Firebase display name on this account is the role word "Child", which no one wants to be called.
    expect(h.sent[0]!.html).toContain('Hi Lebo,');
    expect(h.sent[0]!.html).not.toContain('Hi Child,');
    expect(h.sent[0]!.text).toContain('Hi Lebo,');
  });

  it('falls back to the display name when there is no profile to read', async () => {
    const h = harness();
    const r = await request(h.app)
      .post('/api/account-emails/password-reset')
      .send({ email: 'noprofile@example.org' });
    expect(r.status).toBe(200);
    expect(h.sent[0]!.html).toContain('Hi Mandla,');
  });

  it('rejects a malformed address before doing anything', async () => {
    const h = harness();
    const r = await request(h.app).post('/api/account-emails/password-reset').send({ email: 'not-an-email' });
    expect(r.status).toBe(400);
    expect(h.calls).toHaveLength(0);
  });

  it('tells the app to fall back to Firebase when no email provider is set up', async () => {
    const h = harness(false);
    const r = await request(h.app)
      .post('/api/account-emails/password-reset')
      .send({ email: 'thandi@example.org' });
    expect(r.status).toBe(503);
    expect(r.body.fallback).toBe(true);
    expect(h.sent).toHaveLength(0);
  });

  it('escapes the name and keeps a plain-text version with the link', () => {
    const m = renderAccountEmail({
      kind: 'verify',
      name: '<b>Eve</b>',
      link: 'https://x.test/a?b=1&c=2',
      siteUrl: 'https://sb.test',
    });
    expect(m.html).not.toContain('<b>Eve</b>');
    expect(m.html).toContain('https://x.test/a?b=1&amp;c=2');
    expect(m.text).toContain('https://x.test/a?b=1&c=2');
  });
});
