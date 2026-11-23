import { createHash } from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import type { AuthPort } from '../services/ports.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';
import {
  HoneypotError,
  deleteEvent,
  editEvent,
  reviewEvent,
  submitEvent,
  type EventsRepoPort,
} from '../services/events.js';
import { clientKey } from '../services/clientKey.js';
import type { EmailSender } from '@sportbridge/shared';

/**
 * The events router.
 *
 * `POST /events` is the only write on SportBridge that does not require an account, so it is also the
 * only one where the caller is anonymous. It is rate limited far harder than the rest of the API, and
 * nothing it writes is visible to anybody until staff approve it.
 */
export function eventsRouter(deps: {
  auth: AuthPort;
  events: EventsRepoPort;
  emailSender?: EmailSender;
  siteUrl?: string;
}) {
  const r = Router();

  // Tight on purpose: a person submits an event now and then, a script submits all night. The window
  // is per address, and the per-email cap in the service catches anyone rotating addresses.
  const submitLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    // Counted per IPv4 address and per IPv6 /64: a single host is routinely handed a whole /64 and
    // could otherwise use a fresh address for every request and never reach the limit.
    keyGenerator: (req) => clientKey(req.ip),
    message: {
      error: {
        code: 'TOO_MANY_SUBMISSIONS',
        message: 'Too many events sent from here. Please try again later.',
      },
    },
  });

  const reviewLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });

  /**
   * A salted, truncated hash of the caller's address. Enough to notice a flood from one source, and
   * not enough to identify a person who never agreed to be identified.
   */
  const fromHash = (req: Request): string | null => {
    const ip = req.ip;
    if (!ip) return null;
    const salt = process.env.EVENT_HASH_SALT ?? 'sportbridge-events';
    return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 16);
  };

  r.post('/events', submitLimiter, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = await submitEvent(deps.events, req.body, { fromHash: fromHash(req) });
      res.status(201).json({ id, status: 'pending' });
    } catch (err) {
      // A filled honeypot gets the same answer a real submission does. Telling a bot it was caught
      // only tells whoever wrote it which field to leave alone next time.
      if (err instanceof HoneypotError) {
        res.status(201).json({ id: null, status: 'pending' });
        return;
      }
      next(err);
    }
  });

  r.post(
    '/events/:id/review',
    reviewLimiter,
    requireAuth(deps.auth),
    requireAdmin(),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        res.json(
          await reviewEvent(
            deps.events,
            callerOf(req),
            eventIdOf(req),
            { decision: req.body?.decision, reason: req.body?.reason },
            { sender: deps.emailSender, siteUrl: deps.siteUrl },
          ),
        );
      } catch (err) {
        next(err);
      }
    },
  );

  /** Staff fix a detail on an event that has already been sent in. */
  r.patch(
    '/events/:id',
    reviewLimiter,
    requireAuth(deps.auth),
    requireAdmin(),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        res.json(await editEvent(deps.events, callerOf(req), eventIdOf(req), req.body));
      } catch (err) {
        next(err);
      }
    },
  );

  /** Staff remove an event for good. The only way to take a published one off the site. */
  r.delete(
    '/events/:id',
    reviewLimiter,
    requireAuth(deps.auth),
    requireAdmin(),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        res.json(
          await deleteEvent(
            deps.events,
            callerOf(req),
            eventIdOf(req),
            { reason: req.body?.reason },
            { sender: deps.emailSender, siteUrl: deps.siteUrl },
          ),
        );
      } catch (err) {
        next(err);
      }
    },
  );

  return r;
}

/** Ids come from the URL, so they are checked before they reach a document reference. */
function eventIdOf(req: Request): string {
  const id = req.params.id;
  if (!id || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw new HttpError(400, 'BAD_EVENT_ID', 'Invalid event');
  return id;
}

function callerOf(req: Request): { uid: string; admin: boolean } {
  const claims = req.auth as unknown as { uid: string; admin?: boolean };
  return { uid: claims.uid, admin: claims.admin === true };
}
