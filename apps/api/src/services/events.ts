import {
  eventEditSchema,
  eventSubmissionSchema,
  renderEmail,
  splitSubmission,
  type EventContactDoc,
  type EventDoc,
  type EventSubmissionInput,
  type EmailSender,
} from '@sportbridge/shared';
import { HttpError } from '../middleware/errors.js';

/**
 * Community event submissions.
 *
 * This is the only write path on SportBridge open to somebody with no account, which makes it the only
 * one where the caller is entirely unknown. Two consequences run through this module:
 *
 *  - Nothing a submitter sends decides anything. Status is set here, never read from the body, and the
 *    public document is rebuilt field by field rather than spread from the input.
 *  - Every submission is invisible until a member of staff has read it and approved it. That review is
 *    a child-safety control, not a quality check: the page it publishes to is read by minors.
 */

export interface StoredEvent {
  id: string;
  event: EventDoc;
}

export interface EventsRepoPort {
  create(
    event: EventDoc,
    contact: Omit<EventContactDoc, 'submittedFromHash'>,
    fromHash: string | null,
  ): Promise<string>;
  get(id: string): Promise<StoredEvent | null>;
  getContact(id: string): Promise<EventContactDoc | null>;
  setStatus(
    id: string,
    patch: Pick<EventDoc, 'status' | 'declineReason' | 'reviewedByUid' | 'reviewedAt' | 'updatedAt'>,
  ): Promise<void>;
  /** How many submissions this email address has made since `sinceIso`. */
  countRecentFromEmail(email: string, sinceIso: string): Promise<number>;
  update(id: string, patch: Partial<EventDoc>): Promise<void>;
  /** Removes the event and the submitter's contact record together. */
  remove(id: string): Promise<void>;
  logDecision(entry: {
    eventId: string;
    title: string;
    decision: 'approved' | 'declined' | 'edited' | 'deleted';
    byUid: string;
    at: string;
    reason: string | null;
  }): Promise<void>;
}

export interface EventsCaller {
  uid: string;
  admin: boolean;
}

/** One address may not flood the queue, however many networks it submits from. */
export const MAX_SUBMISSIONS_PER_EMAIL_PER_DAY = 5;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Field names a person never sees and a bot fills in. A filled honeypot is dropped, not rejected. */
export const HONEYPOT_FIELD = 'website';

export class HoneypotError extends Error {}

export interface SubmitContext {
  /** A hashed, truncated client address. Never the address itself: this is a non-user's data. */
  fromHash?: string | null;
  now?: Date;
}

/**
 * Validates and stores a submission. Returns the new id.
 *
 * Throws HttpError(422) with field errors for anything invalid, HttpError(429) when an address has
 * submitted too often today, and HoneypotError when the hidden field was filled — the route answers
 * that one with a normal success, because telling a bot it was caught only teaches it.
 */
export async function submitEvent(
  repo: EventsRepoPort,
  body: unknown,
  ctx: SubmitContext = {},
): Promise<{ id: string }> {
  if (
    body &&
    typeof body === 'object' &&
    String((body as Record<string, unknown>)[HONEYPOT_FIELD] ?? '') !== ''
  ) {
    throw new HoneypotError('honeypot');
  }
  const parsed = eventSubmissionSchema.safeParse(body);
  // The error handler turns a ZodError into a 400 carrying per-field messages, which is what the
  // form reads to mark its inputs. Wrapping it in an HttpError would hide them under `details`.
  if (!parsed.success) throw parsed.error;
  const input: EventSubmissionInput = parsed.data;
  const now = ctx.now ?? new Date();

  // The per-address cap is a second line of defence; the per-IP limiter in front of this route is the
  // first. If the counter cannot be read, let the submission through rather than turning a spam
  // guard into an outage — a real organiser losing their event is the worse failure of the two.
  let recent = 0;
  try {
    recent = await repo.countRecentFromEmail(
      input.submitterEmail,
      new Date(now.getTime() - DAY_MS).toISOString(),
    );
  } catch (err) {
    console.error('[events] submission counter unavailable', err);
  }
  if (recent >= MAX_SUBMISSIONS_PER_EMAIL_PER_DAY) {
    throw new HttpError(
      429,
      'TOO_MANY_SUBMISSIONS',
      'You have sent several events today. Please try again tomorrow, or email us if it is urgent.',
    );
  }

  const { event, contact } = splitSubmission(input, now.toISOString());
  const id = await repo.create(event, contact, ctx.fromHash ?? null);
  return { id };
}

export interface ReviewInput {
  decision: 'approved' | 'declined';
  reason?: string | null;
}

export interface ReviewDeps {
  sender?: EmailSender;
  /** Absolute site URL used in the email's button, e.g. https://sportbridge.co.za */
  siteUrl?: string;
}

/** Staff approve or decline, and the submitter is told either way. */
export async function reviewEvent(
  repo: EventsRepoPort,
  caller: EventsCaller,
  id: string,
  input: ReviewInput,
  deps: ReviewDeps = {},
  now = new Date(),
): Promise<{ ok: true }> {
  if (!caller.admin) throw new HttpError(403, 'FORBIDDEN', 'You do not have access to this action');
  if (input.decision !== 'approved' && input.decision !== 'declined') {
    throw new HttpError(400, 'BAD_DECISION', 'Choose approve or decline');
  }
  const reason = (input.reason ?? '').trim().slice(0, 500) || null;
  if (input.decision === 'declined' && !reason) {
    throw new HttpError(422, 'REASON_REQUIRED', 'Give a reason, so the organiser knows what to fix');
  }

  const stored = await repo.get(id);
  if (!stored) throw new HttpError(404, 'EVENT_NOT_FOUND', 'That event no longer exists');
  if (stored.event.status !== 'pending') {
    throw new HttpError(409, 'ALREADY_REVIEWED', 'Somebody has already reviewed this event');
  }

  const at = now.toISOString();
  await repo.setStatus(id, {
    status: input.decision,
    declineReason: input.decision === 'declined' ? reason : null,
    reviewedByUid: caller.uid,
    reviewedAt: at,
    updatedAt: at,
  });
  await repo.logDecision({
    eventId: id,
    title: stored.event.title,
    decision: input.decision,
    byUid: caller.uid,
    at,
    reason,
  });

  // Fire and forget: the decision is already recorded, and a mail failure must not undo it or make
  // staff think the click did not work.
  void notifySubmitter(repo, id, stored.event, input.decision, reason, deps).catch(() => undefined);
  return { ok: true };
}

async function notifySubmitter(
  repo: EventsRepoPort,
  id: string,
  event: EventDoc,
  decision: 'approved' | 'declined',
  reason: string | null,
  deps: ReviewDeps,
): Promise<void> {
  const sender = deps.sender;
  if (!sender) return;
  const contact = await repo.getContact(id);
  if (!contact?.submitterEmail) return;
  const site = (deps.siteUrl ?? '').replace(/\/$/, '');

  const approved = decision === 'approved';
  const { text, html } = renderEmail({
    toName: contact.submitterName,
    title: approved ? 'Your event is now on SportBridge' : 'We could not publish your event',
    body: approved
      ? `“${event.title}” has been approved and is live on the SportBridge events page. It stays there until the day after it finishes.`
      : `We were not able to publish “${event.title}”. ${reason ?? ''}`.trim() +
        ' You are welcome to send it again once that is sorted.',
    actionLabel: approved ? 'See it on SportBridge' : 'Submit it again',
    actionUrl: `${site}/events`,
    footerNote:
      'You are receiving this because you submitted an event to SportBridge. We keep your contact details only to tell you the outcome.',
  });

  await sender.send({
    to: contact.submitterEmail,
    toName: contact.submitterName,
    subject: approved ? 'Your SportBridge event is live' : 'About the event you sent us',
    text,
    html,
  });
}

/** Staff correct an event: a wrong venue, a typo, a description that needs trimming. */
export async function editEvent(
  repo: EventsRepoPort,
  caller: EventsCaller,
  id: string,
  body: unknown,
  now = new Date(),
): Promise<{ ok: true }> {
  if (!caller.admin) throw new HttpError(403, 'FORBIDDEN', 'You do not have access to this action');
  const parsed = eventEditSchema.safeParse(body);
  if (!parsed.success) throw parsed.error;

  const stored = await repo.get(id);
  if (!stored) throw new HttpError(404, 'EVENT_NOT_FOUND', 'That event no longer exists');

  const at = now.toISOString();
  const edit = parsed.data;
  await repo.update(id, {
    ...edit,
    // A free event carries no price, whatever was in the form when it was ticked.
    priceZar: edit.isFree ? null : edit.priceZar,
    updatedAt: at,
  });
  await repo.logDecision({
    eventId: id,
    title: edit.title,
    decision: 'edited',
    byUid: caller.uid,
    at,
    reason: null,
  });
  return { ok: true };
}

/**
 * Staff remove an event for good.
 *
 * This is the only way to take a published event off the site, so it is deliberately plain: the event
 * and the submitter's contact record go together, and the organiser is told when a reason is given.
 * Spam gets removed without a reason and without an email, because a spammer does not need a reply.
 */
export async function deleteEvent(
  repo: EventsRepoPort,
  caller: EventsCaller,
  id: string,
  input: { reason?: string | null } = {},
  deps: ReviewDeps = {},
  now = new Date(),
): Promise<{ ok: true }> {
  if (!caller.admin) throw new HttpError(403, 'FORBIDDEN', 'You do not have access to this action');
  const stored = await repo.get(id);
  if (!stored) throw new HttpError(404, 'EVENT_NOT_FOUND', 'That event no longer exists');

  const reason = (input.reason ?? '').trim().slice(0, 500) || null;
  // Read the contact before the delete, or there is nothing left to write to.
  const contact = reason ? await repo.getContact(id).catch(() => null) : null;

  await repo.remove(id);
  await repo.logDecision({
    eventId: id,
    title: stored.event.title,
    decision: 'deleted',
    byUid: caller.uid,
    at: now.toISOString(),
    reason,
  });

  if (reason && contact?.submitterEmail && deps.sender) {
    void sendRemovalEmail(
      deps,
      contact.submitterName,
      contact.submitterEmail,
      stored.event.title,
      reason,
    ).catch(() => undefined);
  }
  return { ok: true };
}

async function sendRemovalEmail(
  deps: ReviewDeps,
  toName: string,
  to: string,
  title: string,
  reason: string,
): Promise<void> {
  const site = (deps.siteUrl ?? '').replace(/\/$/, '');
  const { text, html } = renderEmail({
    toName,
    title: 'Your event has been removed from SportBridge',
    body: `We have taken \u201c${title}\u201d off the SportBridge events page. ${reason}`,
    actionLabel: 'Submit an event',
    actionUrl: `${site}/events`,
    footerNote:
      'You are receiving this because you submitted an event to SportBridge. We no longer hold your contact details for it.',
  });
  await deps.sender!.send({ to, toName, subject: 'Your SportBridge event has been removed', text, html });
}
