import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'node:fs';
import path from 'node:path';
import type { AuthPort, UserRepoPort } from './services/ports.js';
import { onboardingRouter } from './routes/onboarding.js';
import { guardianRouter } from './routes/guardian.js';
import { applicationsRouter } from './routes/applications.js';
import { directoryRouter } from './routes/directory.js';
import { orgOnboardingRouter } from './routes/orgOnboarding.js';
import { orgImportRouter } from './routes/orgImport.js';
import { sponsorshipRouter } from './routes/sponsorship.js';
import { membershipRouter } from './routes/membership.js';
import { messagesRouter } from './routes/messages.js';
import { coachVerificationRouter } from './routes/coachVerification.js';
import { emailPreferencesRouter } from './routes/emailPreferences.js';
import { eventsRouter } from './routes/events.js';
import { accountEmailsRouter, type ActionLinkPort } from './routes/accountEmails.js';
import type { SponsorshipRepoPort } from './services/sponsorship.js';
import type { MembershipRepoPort } from './services/membership.js';
import type { MessagesRepoPort } from './services/messages.js';
import type { CoachVerificationRepoPort } from './services/coachVerification.js';
import type { EmailRepoPort } from './services/email.js';
import type { EventsRepoPort } from './services/events.js';
import type { EmailSender } from '@sportbridge/shared';
import type { OrgImportRepoPort } from './services/orgImport.js';
import type { OrgOnboardingRepoPort } from './services/orgOnboarding.js';
import type { DirectoryRepoPort } from './services/directory.js';
import type { ApplicationsRepoPort } from './services/applications.js';
import type { GuardianRepoPort } from './services/guardian.js';
import { errorHandler, notFound } from './middleware/errors.js';

export interface AppDeps {
  auth: AuthPort;
  users: UserRepoPort;
  guardians: GuardianRepoPort;
  applications: ApplicationsRepoPort;
  directory: DirectoryRepoPort;
  orgOnboarding: OrgOnboardingRepoPort;
  orgImport: OrgImportRepoPort;
  sponsorship?: SponsorshipRepoPort;
  membership?: MembershipRepoPort;
  messages?: MessagesRepoPort;
  coachVerification?: CoachVerificationRepoPort;
  email?: EmailRepoPort;
  events?: EventsRepoPort;
  /** Used only to send an event's organiser their outcome; they have no account to notify in-app. */
  emailSender?: EmailSender;
  /** Branded verification and password-reset emails. `live` is false while email only goes to the log. */
  accountEmails?: { links: ActionLinkPort; sender: EmailSender; live: boolean };
  siteUrl?: string;
  webDistDir?: string;
  trustProxyHops?: number;
}

export function createApp(deps: AppDeps) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', deps.trustProxyHops ?? 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          // Firebase Auth loads https://apis.google.com/js/api.js itself (for its reCAPTCHA /
          // abuse-protection check on sign-up) and can render a reCAPTCHA challenge from
          // https://www.gstatic.com and https://www.google.com. Without these, the browser
          // silently blocks the script and Firebase Auth throws "n is not a function" the first
          // time getAuth()/sign-up actually needs it — this is not optional for email/password
          // auth even though we never call Google Sign-In ourselves.
          scriptSrc: ["'self'", 'https://apis.google.com', 'https://www.gstatic.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://www.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://firebasestorage.googleapis.com'],
          fontSrc: ["'self'", 'data:'],
          connectSrc: [
            "'self'",
            'https://*.googleapis.com',
            'https://apis.google.com',
            'https://*.firebaseio.com',
            'wss://*.firebaseio.com',
            'https://*.firebaseapp.com',
            // Sentry's error-ingest endpoint. Harmless with no VITE_SENTRY_DSN set — the web
            // SDK never initialises, so nothing ever calls out to it.
            'https://*.ingest.sentry.io',
            'https://*.ingest.us.sentry.io',
            'https://*.ingest.de.sentry.io',
          ],
          frameSrc: [
            'https://*.firebaseapp.com',
            'https://apis.google.com',
            'https://www.google.com',
            'https://www.gstatic.com',
          ],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );

  // ---- API ----
  const api = express.Router();
  // A 500-row spreadsheet is far larger than a normal request, so the import routes alone get a bigger limit.
  // This must come first: a body that is already parsed is not parsed again by the 50kb parser below.
  api.use('/admin/imports', express.json({ limit: '2mb' }));
  api.use(express.json({ limit: '50kb' }));
  api.use(
    rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }),
  );
  api.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
  api.use(onboardingRouter(deps));
  api.use(guardianRouter(deps));
  api.use(applicationsRouter(deps));
  api.use(directoryRouter(deps));
  api.use(orgOnboardingRouter(deps));
  api.use(orgImportRouter(deps));
  if (deps.sponsorship) api.use(sponsorshipRouter({ auth: deps.auth, sponsorship: deps.sponsorship }));
  if (deps.membership) api.use(membershipRouter({ auth: deps.auth, membership: deps.membership }));
  if (deps.messages) api.use(messagesRouter({ auth: deps.auth, messages: deps.messages }));
  if (deps.coachVerification)
    api.use(coachVerificationRouter({ auth: deps.auth, coachVerification: deps.coachVerification }));
  if (deps.email) api.use(emailPreferencesRouter({ auth: deps.auth, email: deps.email }));
  if (deps.events)
    api.use(
      eventsRouter({
        auth: deps.auth,
        events: deps.events,
        emailSender: deps.emailSender,
        siteUrl: deps.siteUrl,
      }),
    );
  if (deps.accountEmails)
    api.use(
      accountEmailsRouter({
        auth: deps.auth,
        users: deps.users,
        ...deps.accountEmails,
        siteUrl: deps.siteUrl ?? 'https://sportbridge.co.za',
      }),
    );
  api.use(notFound);
  app.use('/api', api);

  // ---- Web app (single Railway service) ----
  const dist = deps.webDistDir;
  if (dist && fs.existsSync(path.join(dist, 'index.html'))) {
    // Hashed build assets, cached hard since their names change on every build.
    app.use(
      '/assets',
      express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: true }),
    );
    // Other static files (images, favicon). These keep their names when a photo is replaced, so
    // they must be revalidated on every visit (a cheap 304 when nothing changed) rather than
    // cached for an hour, or visitors keep seeing the old picture after a deploy.
    app.use(
      express.static(dist, {
        index: false,
        fallthrough: true,
        etag: true,
        setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
      }),
    );
    // Anything that still looks like a file gets a real 404 rather than the SPA shell below.
    // This matters after a redeploy: a browser holding a stale index.html asks for chunk
    // filenames that no longer exist. Falling through would answer with index.html at status 200,
    // so the browser would execute HTML as JavaScript — the cause of a "n is not a function"
    // crash on every page until a hard refresh. Failing loudly here keeps that impossible.
    app.get(/\.[a-zA-Z0-9]+$/, (_req, res) => {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
    });
    // Real SPA routes: always serve the current index.html, never cached.
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
