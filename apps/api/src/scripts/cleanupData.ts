/**
 * Removes the hand-made test data (accounts created while trying the product, their organisations,
 * listings, applications and audit trail) and leaves only the demo seed plus the accounts named on
 * the keep list. Run `npm run audit:data -w apps/api` first to see what is there.
 *
 *   npm run cleanup:data -w apps/api              # dry run: prints what it would delete
 *   npm run cleanup:data -w apps/api -- --yes     # actually delete
 *
 * Options:
 *   --keep-email a@b.com   keep this account and its documents (repeatable).
 *                          Defaults to every account holding the admin claim.
 *   --keep-listed          leave the kept accounts in the public directory
 *                          (by default they are unlisted, so the directory shows demo people only).
 *   --keep-audit-logs      leave auditLogs alone (by default the test-era log is cleared).
 *
 * Deleting is permanent: Firestore documents and Firebase sign-in accounts do not come back.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getAuth, type Auth, type UserRecord } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { loadEnv } from '../config/env.js';
import { initFirebaseAdmin } from '../config/firebaseAdmin.js';

/** Everything the seed writes is prefixed "demo" or keyed by a demo account's uid. */
const DEMO_EMAIL = /@sportbridge\.test$/;
/** Operational logs of test-era actions. Nothing reads them, and they name deleted accounts. */
const WIPE_WHOLE = ['auditLogs'];
/** Where a kept account appears to the public. Removed unless --keep-listed. */
const DIRECTORY = 'directoryProfiles';

export interface Verdict {
  keep: boolean;
  why: string;
}

/**
 * Decides one document. `protectedUids` are the demo accounts and the keep list: a document keyed
 * by one of them, or whose id contains one (applications, connections and threads are keyed that
 * way), belongs to an account that is staying.
 */
export function judgeDoc(args: {
  collection: string;
  id: string;
  protectedUids: ReadonlySet<string>;
  keepUids: ReadonlySet<string>;
  keepListed: boolean;
  keepAuditLogs: boolean;
}): Verdict {
  const { collection, id, protectedUids, keepUids, keepListed, keepAuditLogs } = args;
  if (WIPE_WHOLE.includes(collection))
    return keepAuditLogs ? { keep: true, why: 'log kept on request' } : { keep: false, why: 'test-era log' };
  if (collection === DIRECTORY && keepUids.has(id) && !keepListed)
    return { keep: false, why: 'unlisting the kept account from the public directory' };
  if (id.startsWith('demo')) return { keep: true, why: 'seeded' };
  for (const uid of protectedUids)
    if (id.includes(uid)) return { keep: true, why: 'belongs to a kept account' };
  return { keep: false, why: 'added by hand while testing' };
}

async function allUsers(auth: Auth) {
  const users: UserRecord[] = [];
  let page = await auth.listUsers(1000);
  for (;;) {
    users.push(...page.users);
    if (!page.pageToken) break;
    page = await auth.listUsers(1000, page.pageToken);
  }
  return users;
}

async function deleteRecursive(db: Firestore, path: string) {
  const ref = db.doc(path);
  for (const sub of await ref.listCollections()) {
    for (const d of await sub.listDocuments()) await deleteRecursive(db, d.path);
  }
  await ref.delete();
}

async function cleanup(
  db: Firestore,
  auth: Auth,
  opts: {
    apply: boolean;
    keepEmails: string[];
    keepListed: boolean;
    keepAuditLogs: boolean;
  },
) {
  const users = await allUsers(auth);
  const wanted = new Set(opts.keepEmails.map((e) => e.toLowerCase()));
  const demoUids = new Set<string>();
  const keepUids = new Set<string>();
  const deleteUsers: UserRecord[] = [];

  for (const u of users) {
    const email = (u.email ?? '').toLowerCase();
    const isAdmin = Boolean((u.customClaims as { admin?: boolean } | undefined)?.admin);
    if (DEMO_EMAIL.test(email)) demoUids.add(u.uid);
    else if (wanted.size ? wanted.has(email) : isAdmin) keepUids.add(u.uid);
    else deleteUsers.push(u);
  }
  if (keepUids.size === 0) {
    console.error(
      'Refusing to run: no account matched the keep list, so this would delete every sign-in including yours.\n' +
        'Pass --keep-email you@example.com, or give an account the admin claim first.',
    );
    process.exit(1);
  }
  const protectedUids = new Set([...demoUids, ...keepUids]);

  const doomed: { path: string; why: string }[] = [];
  for (const col of (await db.listCollections()).sort((a, b) => a.id.localeCompare(b.id))) {
    const snap = await col.get();
    for (const doc of snap.docs) {
      const verdict = judgeDoc({
        collection: col.id,
        id: doc.id,
        protectedUids,
        keepUids,
        keepListed: opts.keepListed,
        keepAuditLogs: opts.keepAuditLogs,
      });
      if (!verdict.keep) doomed.push({ path: `${col.id}/${doc.id}`, why: verdict.why });
    }
  }

  console.log(`\n${opts.apply ? 'DELETING' : 'WOULD DELETE'} ${doomed.length} documents:`);
  for (const d of doomed) console.log(`  ${d.path}  (${d.why})`);
  console.log(`\n${opts.apply ? 'DELETING' : 'WOULD DELETE'} ${deleteUsers.length} sign-in accounts:`);
  for (const u of deleteUsers)
    console.log(`  ${u.uid}  ${u.email ?? '(no email)'}  "${u.displayName ?? ''}"`);
  console.log(`\nKeeping ${demoUids.size} demo accounts and ${keepUids.size} of your own:`);
  for (const uid of keepUids) {
    const u = users.find((x) => x.uid === uid);
    console.log(`  ${uid}  ${u?.email ?? ''}`);
  }

  if (!opts.apply) {
    console.log('\nDry run: nothing was changed. Re-run with --yes to delete.\n');
    return;
  }

  for (const d of doomed)
    await deleteRecursive(db, d.path).catch((e) => {
      console.error(`  could not delete ${d.path}: ${(e as Error).message}`);
    });
  for (const u of deleteUsers)
    await auth.deleteUser(u.uid).catch((e) => {
      console.error(`  could not delete account ${u.email}: ${(e as Error).message}`);
    });
  console.log(`\nDone. Run the seed again to refresh the demo data:\n  npm run seed:demo -w apps/api\n`);
}

function loadDotEnvIfPresent(): string | null {
  const path = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..', '.env');
  if (!existsSync(path)) return null;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match || line.trimStart().startsWith('#')) continue;
    const [, key, rawValue] = match;
    if (process.env[key!] !== undefined) continue;
    process.env[key!] = rawValue!.trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return path;
}

async function main() {
  loadDotEnvIfPresent();
  const argv = process.argv.slice(2);
  const keepEmails = argv.flatMap((a, i) => (a === '--keep-email' && argv[i + 1] ? [argv[i + 1]!] : []));
  const app = initFirebaseAdmin(loadEnv());
  await cleanup(getFirestore(app), getAuth(app), {
    apply: argv.includes('--yes'),
    keepEmails,
    keepListed: argv.includes('--keep-listed'),
    keepAuditLogs: argv.includes('--keep-audit-logs'),
  });
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err instanceof Error ? (err.stack ?? err.message) : err);
    process.exit(1);
  });
}
