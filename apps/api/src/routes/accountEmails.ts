import { Router, type Request } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { renderAccountEmail, type EmailSender } from '@sportbridge/shared';
import type { AuthPort } from '../services/ports.js';
import { requireAuth } from '../middleware/auth.js';

/** The Firebase Admin calls this needs. Kept small so tests can stand in for Firebase. */
export interface ActionLinkPort {
  verificationLink(email: string, continueUrl: string): Promise<string>;
  /** Null when no account has this address. */
  passwordResetLink(
    email: string,
    continueUrl: string,
  ): Promise<{ link: string; name: string | null } | null>;
}

/**
 * Sends the branded "verify your email" and "reset your password" emails.
 *
 * When no real email provider is configured the routes answer 503 with `fallback: true`, and the web
 * app sends Firebase's own email instead, so sign-up and password reset never stop working.
 */
export function accountEmailsRouter(deps: {
  auth: AuthPort;
  links: ActionLinkPort;
  sender: EmailSender;
  /** False while email only goes to the log. */
  live: boolean;
  siteUrl: string;
}) {
  const r = Router();
  const site = deps.siteUrl.replace(/\/$/, '');
  // Tight on purpose: these send mail to an address of the caller's choosing.
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  const notLive = { fallback: true, error: 'EMAIL_NOT_CONFIGURED' };

  r.post('/account-emails/verification', limiter, requireAuth(deps.auth), async (req: Request, res, next) => {
    try {
      if (!deps.live) return res.status(503).json(notLive);
      const token = req.auth! as unknown as { email?: string; name?: string; email_verified?: boolean };
      if (!token.email) return res.status(400).json({ error: 'NO_EMAIL' });
      if (token.email_verified) return res.json({ sent: false, alreadyVerified: true });
      const link = await deps.links.verificationLink(token.email, `${site}/verify-email`);
      const mail = renderAccountEmail({ kind: 'verify', name: token.name, link, siteUrl: site });
      await deps.sender.send({ to: token.email, toName: token.name ?? '', ...mail });
      res.json({ sent: true });
    } catch (err) {
      next(err);
    }
  });

  const resetBody = z.object({ email: z.string().trim().toLowerCase().email().max(254) });
  r.post('/account-emails/password-reset', limiter, async (req, res, next) => {
    try {
      const parsed = resetBody.safeParse(req.body ?? {});
      if (!parsed.success) return res.status(400).json({ error: 'INVALID_EMAIL' });
      if (!deps.live) return res.status(503).json(notLive);
      const found = await deps.links.passwordResetLink(parsed.data.email, `${site}/sign-in`);
      if (found) {
        const mail = renderAccountEmail({ kind: 'reset', name: found.name, link: found.link, siteUrl: site });
        await deps.sender.send({ to: parsed.data.email, toName: found.name ?? '', ...mail });
      }
      // Same answer whether or not the account exists, so the form cannot be used to test addresses.
      res.json({ sent: true });
    } catch (err) {
      next(err);
    }
  });

  return r;
}
