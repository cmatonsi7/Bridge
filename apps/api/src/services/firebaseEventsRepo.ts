import { COLLECTIONS, type EventContactDoc, type EventDoc } from '@sportbridge/shared';
import type { Firestore } from 'firebase-admin/firestore';
import type { EventsRepoPort, StoredEvent } from './events.js';

export const EVENTS = 'events';
/** events/{id}/private/contact — staff only, kept out of the public document. */
export const EVENT_CONTACT = 'private';
export const EVENT_CONTACT_DOC = 'contact';

export function firestoreEventsRepo(db: Firestore): EventsRepoPort {
  const events = db.collection(EVENTS);
  const contactRef = (id: string) => events.doc(id).collection(EVENT_CONTACT).doc(EVENT_CONTACT_DOC);

  return {
    async create(event, contact, fromHash) {
      const ref = events.doc();
      const batch = db.batch();
      batch.create(ref, event);
      batch.create(contactRef(ref.id), { ...contact, submittedFromHash: fromHash } satisfies EventContactDoc);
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

    /**
     * Counts this address's recent submissions. The address lives on the staff-only contact document,
     * so this reads across the collection group rather than the events themselves — which is also why
     * the public event never carries the email: it would be queryable by anyone if it did.
     */
    async countRecentFromEmail(email, sinceIso) {
      const snap = await db
        .collectionGroup(EVENT_CONTACT)
        .where('submitterEmail', '==', email)
        .limit(50)
        .get();
      if (snap.empty) return 0;
      const ids = snap.docs
        .map((d) => d.ref.parent.parent?.id)
        .filter((v): v is string => typeof v === 'string');
      if (!ids.length) return 0;
      // createdAt lives on the event, not the contact, so the count is finished here. Batched in
      // tens because `in` takes no more than thirty values.
      let recent = 0;
      for (let i = 0; i < ids.length; i += 10) {
        const batch = await events
          .where(
            '__name__',
            'in',
            ids.slice(i, i + 10).map((v) => events.doc(v)),
          )
          .get();
        recent += batch.docs.filter((d) => ((d.data() as EventDoc).createdAt ?? '') >= sinceIso).length;
      }
      return recent;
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
