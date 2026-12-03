/**
 * Lists everything in Firestore and Firebase Auth, split into what the demo seed wrote and what
 * came from somewhere else (hand-made accounts, organisations added while testing, leftovers from
 * earlier builds). Read-only: it deletes nothing.
 *
 *   npm run audit:data -w apps/api
 *
 * Use it before a cleanup, so the list of things to remove is a fact rather than a guess.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { loadEnv } from '../config/env.js';
import { initFirebaseAdmin } from '../config/firebaseAdmin.js';

/** Everything the seed writes is either prefixed "demo" or keyed by a demo account's uid. */
const SEEDED_PREFIX = 'demo';
const DEMO_EMAIL = /@sportbridge\.test$/;

function isSeeded(id: string, demoUids: Set<string>) {
  if (id.startsWith(SEEDED_PREFIX)) return true;
  for (const uid of demoUids) if (id.includes(uid)) return true;
  return false;
}

async function demoAccountUids(auth: Auth) {
  const uids = new Set<string>();
  let page = await auth.listUsers(1000);
  for (;;) {
    for (const u of page.users) if (u.email && DEMO_EMAIL.test(u.email)) uids.add(u.uid);
    if (!page.pageToken) break;
    page = await auth.listUsers(1000, page.pageToken);
  }
  return uids;
}

async function audit(db: Firestore, auth: Auth) {
  const demoUids = await demoAccountUids(auth);

  console.log('\n=== SIGN-IN ACCOUNTS ===');
  const keep: string[] = [];
  const other: string[] = [];
  let page = await auth.listUsers(1000);
  for (;;) {
    for (const u of page.users) {
      const claims = (u.customClaims ?? {}) as { role?: string; admin?: boolean };
      const line = `${u.uid}  ${u.email ?? '(no email)'}  "${u.displayName ?? ''}"  role=${claims.role ?? '-'}${claims.admin ? ' ADMIN' : ''}  created=${u.metadata.creationTime.slice(0, 16)}`;
      (demoUids.has(u.uid) ? keep : other).push(line);
    }
    if (!page.pageToken) break;
    page = await auth.listUsers(1000, page.pageToken);
  }
  console.log(`\n-- seeded demo accounts (${keep.length}) --`);
  for (const l of keep) console.log('  ' + l);
  console.log(`\n-- OTHER accounts (${other.length}) --`);
  for (const l of other) console.log('  ' + l);

  console.log('\n=== FIRESTORE ===');
  const collections = await db.listCollections();
  for (const col of collections.sort((a, b) => a.id.localeCompare(b.id))) {
    const snap = await col.get();
    const seeded = snap.docs.filter((d) => isSeeded(d.id, demoUids));
    const rest = snap.docs.filter((d) => !isSeeded(d.id, demoUids));
    console.log(`\n${col.id}: ${snap.size} total, ${seeded.length} seeded, ${rest.length} other`);
    for (const d of rest) {
      const data = d.data() as Record<string, unknown>;
      const label =
        (data.displayName as string) ??
        (data.name as string) ??
        (data.title as string) ??
        (data.email as string) ??
        '';
      console.log(`    OTHER  ${d.id}${label ? `  "${label}"` : ''}`);
    }
  }
  console.log('\nNothing was changed. This script only reads.\n');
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
  const app = initFirebaseAdmin(loadEnv());
  await audit(getFirestore(app), getAuth(app));
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err instanceof Error ? (err.stack ?? err.message) : err);
    process.exit(1);
  });
}

export { isSeeded };
