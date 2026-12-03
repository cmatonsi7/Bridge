/**
 * The demonstration data set is shown to real people, live, so it has to satisfy the same schemas the
 * app itself enforces. These tests run every seeded document through the app's own validators, which
 * is the thing that would otherwise only be discovered mid-session.
 */
import { describe, expect, it } from 'vitest';
import {
  APPLICATION_STATUSES,
  CURRENT_TERMS_VERSION,
  LISTING_KINDS,
  SPONSORSHIP_CATEGORIES,
  athleteProfileSchema,
  athletePrivacySchema,
  calendarEntrySchema,
  coachProfileSchema,
  coachPrivacySchema,
  EVENT_CATEGORIES,
  eventEditSchema,
  isOpen,
  isUpcomingEvent,
  listingSchema,
  organisationProfileSchema,
  orgPrivacySchema,
  sponsorshipRequestSchema,
  todayIso,
  type ApplicationDoc,
  type ConnectionDoc,
  type DirectoryEntryDoc,
  type EventDoc,
  type ListingDoc,
  type MessageDoc,
  type ThreadDoc,
  type UserDoc,
} from '@sportbridge/shared';
import { buildDemoData, type DemoUids } from './seedDemo.js';

const UIDS: DemoUids = {
  coach: 'uidCoach',
  athlete: 'uidAthlete',
  juniorAthlete: 'uidJunior',
  guardian: 'uidGuardian',
  unionOwner: 'uidUnionOwner',
  academyOwner: 'uidAcademyOwner',
};

const docs = buildDemoData(UIDS);

/** Every path whose first segment is `collection` and that has exactly one more segment. */
const topLevel = (collection: string) =>
  Object.entries(docs).filter(([path]) => {
    const parts = path.split('/');
    return parts.length === 2 && parts[0] === collection;
  });

const at = (path: string) => {
  const doc = docs[path];
  if (!doc) throw new Error(`No seeded document at ${path}`);
  return doc;
};

describe('demo seed — shape', () => {
  it('writes every document to an even-segmented path', () => {
    for (const path of Object.keys(docs)) {
      expect(path.split('/').length % 2, `${path} is not a document path`).toBe(0);
    }
  });

  it('seeds one account document per person, all active and onboarded', () => {
    const users = topLevel('users');
    // Six accounts can sign in (the demonstration cast); the rest are the showcase people, who
    // have documents but no auth account.
    const signIn = users.filter(([path]) => !path.startsWith('users/demoShow'));
    expect(signIn).toHaveLength(6);
    for (const [path, raw] of users) {
      const user = raw as unknown as UserDoc;
      expect(user.onboardingComplete, path).toBe(true);
      expect(user.status, path).toBe('active');
      expect(user.termsVersion, path).toBe(CURRENT_TERMS_VERSION);
      expect(user.displayName, path).toBe(`${user.firstName} ${user.surname}`);
    }
  });

  it('gives organisation owners an organisation that exists', () => {
    for (const [, raw] of topLevel('users')) {
      const user = raw as unknown as UserDoc;
      if (user.role !== 'organisation') continue;
      expect(user.organisationId).toBeTruthy();
      expect(docs[`organisations/${user.organisationId}`]).toBeDefined();
    }
  });

  it('gives organisation accounts no date of birth, and everyone else one', () => {
    for (const [path, raw] of topLevel('users')) {
      const user = raw as unknown as UserDoc;
      const details = at(`users/${user.uid}/private/details`);
      expect(details.mobile, path).toMatch(/^\+?\d{9,15}$/);
      if (user.role === 'organisation') expect(details.dateOfBirth, path).toBeUndefined();
      else expect(details.dateOfBirth, path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('demo seed — profiles pass the app schemas', () => {
  it('both athlete profiles are valid', () => {
    for (const [path, profile] of topLevel('athleteProfiles')) {
      const parsed = athleteProfileSchema.safeParse(profile);
      expect(parsed.success, `${path}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
      expect(athletePrivacySchema.safeParse(profile.privacy).success, path).toBe(true);
    }
    expect(topLevel('athleteProfiles')).toHaveLength(2);
  });

  it('the coach profile is valid', () => {
    const profile = at(`coachProfiles/${UIDS.coach}`);
    const parsed = coachProfileSchema.safeParse(profile);
    expect(parsed.success, JSON.stringify(parsed.error?.issues)).toBe(true);
    expect(coachPrivacySchema.safeParse(profile.privacy).success).toBe(true);
  });

  it('every organisation is valid, and two of them belong to the golf story', () => {
    for (const [path, org] of topLevel('organisations')) {
      const parsed = organisationProfileSchema.safeParse(org);
      expect(parsed.success, `${path}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
      expect(orgPrivacySchema.safeParse(org.privacy).success, path).toBe(true);
    }
    // The two the demo accounts own and post from; the rest are the showcase backdrop.
    const story = topLevel('organisations').filter(([path]) => path.startsWith('organisations/demoOrg'));
    expect(story.length).toBeGreaterThanOrEqual(2);
    expect(topLevel('organisations').map(([p]) => p)).toEqual(
      expect.arrayContaining([
        'organisations/demoOrgWesternCapeGolf',
        'organisations/demoOrgAtlanticBeachGolf',
      ]),
    );
  });

  it('profiles are complete enough to show a full dashboard', () => {
    const athlete = at(`athleteProfiles/${UIDS.athlete}`);
    expect((athlete.bio as string).length).toBeGreaterThanOrEqual(20);
    expect((athlete.skills as string[]).length).toBeGreaterThan(0);
    const coach = at(`coachProfiles/${UIDS.coach}`);
    expect((coach.bio as string).length).toBeGreaterThanOrEqual(20);
    expect((coach.specialisations as string[]).length).toBeGreaterThan(0);
  });

  it('gives the adult golfer achievements and the coach qualifications', () => {
    const achievements = Object.keys(docs).filter((p) =>
      p.startsWith(`athleteProfiles/${UIDS.athlete}/achievements/`),
    );
    const qualifications = Object.keys(docs).filter((p) =>
      p.startsWith(`coachProfiles/${UIDS.coach}/qualifications/`),
    );
    expect(achievements.length).toBeGreaterThanOrEqual(2);
    expect(qualifications.length).toBeGreaterThanOrEqual(2);
  });
});

describe('demo seed — listings', () => {
  const listings = topLevel('listings');

  it('every listing passes the listing schema', () => {
    for (const [path, listing] of listings) {
      // The schema only accepts draft and published as an input status; a closed listing is a
      // published one that has been closed, so it is validated as published.
      const input = { ...listing, status: listing.status === 'closed' ? 'published' : listing.status };
      const withFutureDeadline = listing.status === 'closed' ? { ...input, deadline: todayIso() } : input;
      const parsed = listingSchema.safeParse(withFutureDeadline);
      expect(parsed.success, `${path}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
    }
  });

  it('uses alphanumeric ids, which the apply route requires', () => {
    for (const [path] of listings) {
      expect(path.split('/')[1]).toMatch(/^[A-Za-z0-9]{1,64}$/);
    }
  });

  it('has published listings that are still open, plus one closed and one draft', () => {
    const byStatus = (status: string) => listings.filter(([, l]) => l.status === status);
    expect(byStatus('published').length).toBeGreaterThanOrEqual(4);
    expect(byStatus('closed')).toHaveLength(1);
    expect(byStatus('draft')).toHaveLength(1);
    for (const [path, l] of byStatus('published')) {
      expect(isOpen(l as unknown as ListingDoc), `${path} should still be open`).toBe(true);
    }
  });

  it('names a real owner and organisation on every listing', () => {
    const uids = Object.values(UIDS);
    for (const [path, l] of listings) {
      expect(uids, path).toContain(l.ownerUid);
      expect(docs[`organisations/${l.orgId}`], path).toBeDefined();
      expect(LISTING_KINDS, path).toContain(l.kind);
    }
  });

  it('keeps the demonstration story on golf, with the showcase backdrop around it', () => {
    // The walked-through story is all golf: the "demoGolf" listings tie to the demo accounts.
    const story = listings.filter(([path]) => path.startsWith('listings/demoGolf'));
    expect(story.length).toBeGreaterThanOrEqual(4);
    for (const [path, l] of story) {
      expect(l.sports, path).toEqual(['Golf']);
    }
    // The backdrop exists so the discovery pages are not two cards on an empty page. It is
    // deliberately other sports and other provinces.
    const backdrop = listings.filter(([path]) => path.startsWith('listings/demoShow'));
    expect(backdrop.length).toBeGreaterThanOrEqual(8);
    const sports = new Set(backdrop.flatMap(([, l]) => l.sports as string[]));
    const provinces = new Set(backdrop.map(([, l]) => l.province as string));
    expect(sports.has('Golf')).toBe(false);
    expect(sports.size).toBeGreaterThanOrEqual(4);
    expect(provinces.size).toBeGreaterThanOrEqual(3);
  });
});

describe('demo seed — applications', () => {
  const applications = topLevel('applications');

  it('each application points at a seeded listing and uses the derived id', () => {
    expect(applications.length).toBeGreaterThanOrEqual(3);
    for (const [path, raw] of applications) {
      const app = raw as unknown as ApplicationDoc;
      expect(APPLICATION_STATUSES, path).toContain(app.status);
      expect(docs[`listings/${app.listingId}`], path).toBeDefined();
      expect(path.split('/')[1], path).toBe(`${app.listingId}_${app.applicantUid}`);
      expect(app.history.length, path).toBeGreaterThan(0);
      expect(app.history[0]!.status, path).toBe('submitted');
    }
  });

  it('never exposes a child applicant’s contact details', () => {
    for (const [path, raw] of applications) {
      const app = raw as unknown as ApplicationDoc;
      if (!app.applicantIsMinor) continue;
      expect(app.snapshot.email, path).toBeNull();
      expect(app.snapshot.phone, path).toBeNull();
    }
  });

  it('keeps the applicant’s minor flag in step with their account', () => {
    for (const [path, raw] of applications) {
      const app = raw as unknown as ApplicationDoc;
      const user = at(`users/${app.applicantUid}`) as unknown as UserDoc;
      expect(app.applicantIsMinor, path).toBe(user.isMinor);
      expect(app.snapshot.isMinor, path).toBe(user.isMinor);
    }
  });

  it('respects the free plan’s cap of three live applications per member', () => {
    const pending = new Map<string, number>();
    for (const [, raw] of applications) {
      const app = raw as unknown as ApplicationDoc;
      if (app.status !== 'submitted' && app.status !== 'shortlisted') continue;
      pending.set(app.applicantUid, (pending.get(app.applicantUid) ?? 0) + 1);
    }
    for (const [uid, count] of pending) {
      expect(count, `${uid} has too many live applications for the Starter plan`).toBeLessThanOrEqual(3);
    }
  });
});

describe('demo seed — safeguarding', () => {
  it('never lists an under-18 athlete in the directory', () => {
    for (const [path, raw] of topLevel('directoryProfiles')) {
      const entry = raw as unknown as DirectoryEntryDoc;
      const user = docs[`users/${entry.uid}`] as unknown as UserDoc | undefined;
      if (!user) continue; // organisation entries are keyed by org id
      expect(user.isMinor, `${path} must not be a minor`).toBe(false);
    }
    expect(docs[`directoryProfiles/${UIDS.juniorAthlete}`]).toBeUndefined();
  });

  it('keeps the minor athlete’s profile private and undiscoverable', () => {
    const junior = at(`athleteProfiles/${UIDS.juniorAthlete}`);
    expect(junior.visibility).toBe('private');
    expect((junior.privacy as { discoverable: boolean }).discoverable).toBe(false);
  });

  it('gives the minor a verified guardian and lists them on the account', () => {
    const link = Object.entries(docs).find(([p]) => p.startsWith('guardianLinks/'))?.[1];
    expect(link).toBeDefined();
    expect(link!.status).toBe('verified');
    expect(link!.athleteUid).toBe(UIDS.juniorAthlete);
    expect(link!.guardianUid).toBe(UIDS.guardian);
    expect(link!.consentVersion).toBe(CURRENT_TERMS_VERSION);
    const junior = at(`users/${UIDS.juniorAthlete}`) as unknown as UserDoc;
    expect(junior.guardianUids).toEqual([UIDS.guardian]);
  });

  it('leaves the coach request for the child pending, for the parent to answer', () => {
    const conn = at(`connections/${UIDS.coach}_${UIDS.juniorAthlete}`) as unknown as ConnectionDoc;
    expect(conn.status).toBe('pending');
    expect(conn.athleteIsMinor).toBe(true);
    expect(conn.decidedByUid).toBeNull();
    expect(conn.decidedByRole).toBeNull();
  });

  it('notifies both the parent and the child about that request', () => {
    const notifications = Object.entries(docs).filter(([p]) => p.includes('/notifications/'));
    const forGuardian = notifications.filter(([p]) => p.startsWith(`users/${UIDS.guardian}/`));
    const forChild = notifications.filter(([p]) => p.startsWith(`users/${UIDS.juniorAthlete}/`));
    expect(forGuardian.some(([, n]) => n.type === 'connection.request')).toBe(true);
    expect(forChild.some(([, n]) => n.type === 'connection.request')).toBe(true);
  });

  it('does not publish a sponsorship request on behalf of a child', () => {
    for (const [path, request] of topLevel('sponsorshipRequests')) {
      expect(request.forChild, path).toBe(false);
      const user = at(`users/${request.athleteUid}`) as unknown as UserDoc;
      expect(user.isMinor, path).toBe(false);
    }
  });
});

describe('demo seed — connections and messages', () => {
  it('uses the derived connection id and names real people', () => {
    for (const [path, raw] of topLevel('connections')) {
      const conn = raw as unknown as ConnectionDoc;
      expect(path.split('/')[1]).toBe(`${conn.coachUid}_${conn.athleteUid}`);
      expect((at(`users/${conn.coachUid}`) as unknown as UserDoc).role).toBe('coach');
      expect((at(`users/${conn.athleteUid}`) as unknown as UserDoc).role).toBe('athlete');
    }
  });

  it('opens a thread only on the accepted connection', () => {
    const threads = topLevel('messageThreads');
    expect(threads).toHaveLength(1);
    const [path, raw] = threads[0]!;
    const thread = raw as unknown as ThreadDoc;
    expect(path.split('/')[1]).toBe(`connection_${thread.sourceId}`);
    const conn = at(`connections/${thread.sourceId}`) as unknown as ConnectionDoc;
    expect(conn.status).toBe('accepted');
    expect(thread.status).toBe('open');
    expect(thread.hasMinor).toBe(false);
    expect(thread.guardianUids).toEqual([]);
    expect(thread.participantUids.sort()).toEqual([conn.athleteUid, conn.coachUid].sort());
  });

  it('every message belongs to the thread and comes from a participant', () => {
    const thread = topLevel('messageThreads')[0]![1] as unknown as ThreadDoc;
    const entries = Object.entries(docs)
      .filter(([p]) => p.includes('/entries/'))
      .map(([p, raw]) => [p, raw as unknown as MessageDoc] as const);
    expect(entries.length).toBeGreaterThanOrEqual(3);
    for (const [path, message] of entries) {
      expect(message.threadId, path).toBe(thread.id);
      expect(thread.participantUids, path).toContain(message.senderUid);
      expect(message.body.length, path).toBeGreaterThan(0);
      expect(message.body.length, path).toBeLessThanOrEqual(2000);
    }
  });

  it('matches the thread preview to its most recent message', () => {
    const thread = topLevel('messageThreads')[0]![1] as unknown as ThreadDoc;
    const latest = Object.entries(docs)
      .filter(([p]) => p.includes('/entries/'))
      .map(([, raw]) => raw as unknown as MessageDoc)
      .sort((a, b) => b.sentAt.localeCompare(a.sentAt))[0]!;
    expect(thread.lastMessageAt).toBe(latest.sentAt);
    expect(thread.lastMessageBy).toBe(latest.senderUid);
    expect(thread.lastMessagePreview).toBe(latest.body);
  });
});

describe('demo seed — sponsorship, membership and calendar', () => {
  it('the sponsorship request passes its schema and is live', () => {
    const [path, request] = topLevel('sponsorshipRequests')[0]!;
    const parsed = sponsorshipRequestSchema.safeParse(request);
    expect(parsed.success, `${path}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
    expect(SPONSORSHIP_CATEGORIES).toContain(request.category);
    expect(request.status).toBe('open');
    expect(new Date(request.expiresAt as string).getTime()).toBeGreaterThan(Date.now());
    // An adult asker is shown by first name and surname initial, never in full.
    expect(request.displayName).toMatch(/^\S+ \S\.$/);
  });

  it('fills the support board with valid requests from adults, each with a matching offer count', () => {
    const requests = topLevel('sponsorshipRequests');
    expect(requests.length).toBeGreaterThanOrEqual(7);
    for (const [path, request] of requests) {
      const parsed = sponsorshipRequestSchema.safeParse(request);
      expect(parsed.success, `${path}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
      expect(request.status, path).toBe('open');
      expect(new Date(request.expiresAt as string).getTime(), path).toBeGreaterThan(Date.now());
      const id = path.split('/')[1]!;
      const offers = topLevel('sponsorshipOffers').filter(([, o]) => o.requestId === id);
      expect(request.offerCount, path).toBe(offers.length);
    }
  });

  it('counts the offers on the request correctly', () => {
    const [reqPath, request] = topLevel('sponsorshipRequests')[0]!;
    const requestId = reqPath.split('/')[1]!;
    const offers = topLevel('sponsorshipOffers').filter(([, o]) => o.requestId === requestId);
    expect(request.offerCount).toBe(offers.length);
    for (const [path, offer] of offers) {
      expect(path.split('/')[1], path).toBe(`${offer.requestId}_${offer.offererUid}`);
      // Contact details appear only once the athlete accepts, which happens live in the demonstration.
      expect(offer.status, path).toBe('pending');
      expect(offer.contacts, path).toBeNull();
    }
  });

  it('gives every account a membership, with organisations on a live trial', () => {
    const memberships = topLevel('memberships');
    expect(memberships).toHaveLength(6);
    for (const [path, m] of memberships) {
      const user = at(`users/${m.uid}`) as unknown as UserDoc;
      if (user.role === 'organisation') {
        expect(m.plan, path).toBe('organisation');
        expect(m.status, path).toBe('trialing');
        expect(new Date(m.trialEndsAt as string).getTime(), path).toBeGreaterThan(Date.now());
      } else {
        expect(m.plan, path).toBe('starter');
        expect(m.status, path).toBe('free');
        expect(m.trialEndsAt, path).toBeNull();
      }
    }
  });

  it('every calendar entry is valid and in the future', () => {
    const entries = Object.entries(docs).filter(([p]) => p.includes('/calendarEntries/'));
    expect(entries.length).toBeGreaterThan(0);
    for (const [path, entry] of entries) {
      const parsed = calendarEntrySchema.safeParse(entry);
      expect(parsed.success, `${path}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
      expect((entry.date as string) >= todayIso(), `${path} is in the past`).toBe(true);
    }
  });

  it('only saves listings that exist', () => {
    for (const [path, saved] of Object.entries(docs).filter(([p]) => p.includes('/saved/'))) {
      expect(docs[`listings/${saved.listingId}`], path).toBeDefined();
      expect(path.split('/')[3], path).toBe(saved.listingId);
    }
  });
});

describe('demo seed — public events', () => {
  const events = () => topLevel('events') as [string, EventDoc][];

  it('seeds a good spread of events', () => {
    expect(events().length).toBeGreaterThanOrEqual(10);
    const categories = new Set(events().map(([, e]) => e.category));
    expect(categories.size, 'should show most event categories').toBeGreaterThanOrEqual(6);
    for (const c of categories) expect(EVENT_CATEGORIES).toContain(c);
    expect(new Set(events().map(([, e]) => e.province)).size).toBeGreaterThanOrEqual(6);
    expect(events().some(([, e]) => e.isFree)).toBe(true);
    expect(events().some(([, e]) => !e.isFree)).toBe(true);
  });

  it('every event passes the same rules staff and the public form are held to', () => {
    for (const [path, e] of events()) {
      const parsed = eventEditSchema.safeParse({
        title: e.title,
        category: e.category,
        sports: e.sports,
        description: e.description,
        startDate: e.startDate,
        endDate: e.endDate ?? '',
        startTime: e.startTime ?? '',
        venue: e.venue,
        city: e.city,
        province: e.province,
        isFree: e.isFree,
        priceZar: e.priceZar,
        link: e.link ?? '',
        organiserName: e.organiserName,
      });
      expect(parsed.success, `${path}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
    }
  });

  it('only publishes approved events that are still to come', () => {
    for (const [path, e] of events()) {
      expect(e.status, path).toBe('approved');
      expect(isUpcomingEvent(e), `${path} is already over`).toBe(true);
      expect(e.declineReason, path).toBeNull();
    }
  });

  it('carries no submitter details, which belong in a separate staff-only document', () => {
    for (const [path, e] of events()) {
      expect(JSON.stringify(e), path).not.toMatch(/submitter|@|\+27/i);
    }
    expect(Object.keys(docs).filter((p) => p.startsWith('events/') && p.includes('/private/'))).toEqual([]);
  });

  it('uses unique, alphanumeric ids', () => {
    const ids = events().map(([path]) => path.split('/')[1]!);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[A-Za-z0-9]{1,64}$/);
  });
});
