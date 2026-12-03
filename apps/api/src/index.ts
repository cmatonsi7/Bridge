import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { loadEnv } from './config/env.js';
import { initFirebaseAdmin } from './config/firebaseAdmin.js';
import { initSentry, reportError } from './config/sentry.js';
import { firebaseActionLinks, firebaseAuthPort, firestoreUserRepo } from './services/firebasePorts.js';
import { firestoreGuardianRepo } from './services/firebaseGuardianRepo.js';
import { firestoreApplicationsRepo } from './services/firebaseApplicationsRepo.js';
import { firestoreDirectoryRepo } from './services/firebaseDirectoryRepo.js';
import { firestoreOrgOnboardingRepo } from './services/firebaseOrgOnboardingRepo.js';
import { firestoreOrgImportRepo } from './services/firebaseOrgImportRepo.js';
import { firestoreSponsorshipRepo } from './services/firebaseSponsorshipRepo.js';
import { firestoreMembershipRepo } from './services/firebaseMembershipRepo.js';
import { firestoreMessagesRepo } from './services/firebaseMessagesRepo.js';
import { firestoreCoachVerificationRepo } from './services/firebaseCoachVerificationRepo.js';
import { getStorage } from 'firebase-admin/storage';
import { firestoreEmailRepo } from './services/firebaseEmailRepo.js';
import { firestoreEventsRepo } from './services/firebaseEventsRepo.js';
import { deliverEmails } from './services/email.js';
import { emailIsLive, senderFromEnv } from './services/emailSenders.js';
import { setNotificationDispatcher } from './services/notifier.js';
import { createApp } from './app.js';

const env = loadEnv();
initSentry();
// Catches what the Express error handler never sees — a crash in a fire-and-forget call like
// the email dispatch below, or anything else outside a request/response cycle. Reported, not
// fatal: a long-running server shouldn't go down over one bad error.
process.on('unhandledRejection', reportError);
process.on('uncaughtException', reportError);

const firebaseApp = initFirebaseAdmin(env);
const here = path.dirname(fileURLToPath(import.meta.url));
const webDistDir = env.WEB_DIST_DIR ?? path.resolve(here, '../../web/dist');

const messagesRepo = firestoreMessagesRepo(getFirestore(firebaseApp));
const emailRepo = firestoreEmailRepo(getFirestore(firebaseApp));

/**
 * Email is wired here, once, and reached from the repositories through the notifier. Without a provider
 * configured this logs instead of sending, which is the state the platform ships in today.
 */
const appUrl = process.env.APP_URL ?? 'https://bridge-ekz6.onrender.com';

setNotificationDispatcher((outbox) => {
  void deliverEmails({ repo: emailRepo, sender: senderFromEnv(), appUrl }, outbox);
});

const app = createApp({
  auth: firebaseAuthPort(getAuth(firebaseApp)),
  users: firestoreUserRepo(getFirestore(firebaseApp)),
  guardians: firestoreGuardianRepo(getFirestore(firebaseApp)),
  applications: firestoreApplicationsRepo(getFirestore(firebaseApp)),
  directory: firestoreDirectoryRepo(getFirestore(firebaseApp)),
  orgOnboarding: firestoreOrgOnboardingRepo(getFirestore(firebaseApp)),
  orgImport: firestoreOrgImportRepo(getFirestore(firebaseApp)),
  sponsorship: firestoreSponsorshipRepo(getFirestore(firebaseApp)),
  membership: firestoreMembershipRepo(getFirestore(firebaseApp)),
  messages: messagesRepo,
  email: emailRepo,
  events: firestoreEventsRepo(getFirestore(firebaseApp)),
  // An event organiser has no account, so their approval or decline cannot go through the
  // notification pipeline; it is sent straight to the address they gave on the form.
  emailSender: senderFromEnv(),
  siteUrl: appUrl,
  accountEmails: {
    links: firebaseActionLinks(getAuth(firebaseApp)),
    sender: senderFromEnv(),
    live: emailIsLive(),
  },
  coachVerification: firestoreCoachVerificationRepo(getFirestore(firebaseApp), getStorage(firebaseApp)),
  webDistDir,
  trustProxyHops: env.TRUST_PROXY_HOPS,
});

app.listen(env.PORT, () => {
  console.log(`[api] SportBridge listening on :${env.PORT} (${env.NODE_ENV})`);
});
