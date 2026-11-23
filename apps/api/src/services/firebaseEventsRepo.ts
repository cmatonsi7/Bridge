import { createHash } from 'node:crypto';
import { COLLECTIONS, type EventContactDoc, type EventDoc } from '@sportbridge/shared';
import type { Firestore } from 'firebase-admin/firestore';
import type { EventsRepoPort, StoredEvent } from './events.js';

export const EVENTS = 'events';
/** events/{id}/private/contact — staff only, kept out of the public document. */
export const EVENT_CONTACT = 'private';
export const EVENT_CONTACT_DOC = 'contact';
/** eventSubmitters/{hash} — a rolling per-address count. Server-only; no client ever reads it. */
export const EVENT_SUBMITTERS = 'eventSubmitters';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The counter is keyed by a hash of the address rather than the address itself. It only ever has to
 * be looked up by exact address, so there is no reason to keep a readable email in a second place —
 * and a hash cannot be browsed if the collection is ever exposed by mistake.
 */
const submitterKey = (email: string) =>
  createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 40);

interface SubmitterCounter {
  count: number;
  windowStartIso: string;
  updatedAt: string;
}

export function firestoreEventsRepo(db: Firestore): EventsRepoPort {
  const events = db.collection(EVENTS);
  const contactRef = (id: string) => events.doc(id).collection(EVENT_CONTACT).doc(EVENT_CONTACT_DOC);
  const counterRef = (email: string) => db.collection(EVENT_SUBMITTERS).doc(submitterKey(email));

  return {
    async create(event, contact, fromHash) {
      const ref = events.doc();
      const now = event.createdAt;
      const windowFloor = new Date(Date.parse(now) - DAY_MS).toISOString();

      // Roll the per-address counter forward in the same write as the event, so a submission is
      // never recorded without being counted.
      const counter = counterRef(contact.submitterEmail);
      const prev = (await counter.get()).data() as SubmitterCounter | undefined;
      const inWindow = prev !== undefined && prev.windowStartIso > windowFloor;

      const batch = db.batch();
      batch.create(ref, event);
      batch.create(contactRef(ref.id), { ...contact, submittedFromHash: fromHash } satisfies EventContactDoc);
      batch.set(counter, {
        count: (inWindow ? (prev?.count ?? 0) : 0) + 1,
        windowStartIso: inWindow ? prev!.windowStartIso : now,
        updatedAt: now,
      } satisfies SubmitterCounter);
      await batch.commit();
      return ref.id;
    },

    async get(id): Promise<StoredEvent | null> {
      const snap = await events.doc(id).get();
      return snap.exists ? { id: snap.id, event: snap.data() as EventDoc } : null;
    },

    async getContact(id) {
      const snap = await contactRef(id).get();
      return snap.exists ? (snap.data() as EventContactDoc) : null;
    },

    async setStatus(id, patch) {
      await events.doc(id).update(patch);
    },

    async update(id, patch) {
      await events.doc(id).update(patch);
    },

    /** The event and the submitter's contact record go together; neither outlives the other. */
    async remove(id) {
      const batch = db.batch();
      batch.delete(contactRef(id));
      batch.delete(events.doc(id));
      await batch.commit();
    },

    /**
     * One document read, no query and so no index to maintain.
     *
     * An earlier version walked the `private` collection group looking for the address. That needed a
     * composite index Firestore will not create on its own, and it searched a collection group shared
     * with every user's own private details — the wrong shape in both respects.
     */
    async countRecentFromEmail(email, sinceIso) {
      const snap = await counterRef(email).get();
      const data = snap.data() as SubmitterCounter | undefined;
      if (!data) return 0;
      return data.windowStartIso >= sinceIso ? (data.count ?? 0) : 0;
    },

    async logDecision(entry) {
      await db.collection(COLLECTIONS.auditLogs).add({
        type: `event.${entry.decision}`,
        eventId: entry.eventId,
        title: entry.title,
        by: entry.byUid,
        at: entry.at,
        reason: entry.reason,
      });
    },
  };
}
