import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage, type FirebaseStorage } from 'firebase/storage';

/**
 * Firebase web configuration. These values identify the project and are safe to ship to browsers;
 * access is controlled by Firebase Auth and the security rules, not by keeping them secret.
 */
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const useEmulators = import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';
export const firebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId) || useEmulators;

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let storage: FirebaseStorage | undefined;

if (firebaseConfigured) {
  app = initializeApp(
    useEmulators && !config.apiKey ? { apiKey: 'demo', projectId: 'demo-sportbridge' } : config,
  );
  // Keep the sign-in in localStorage first, IndexedDB only as a fallback. iOS Safari drops IndexedDB
  // connections when the tab is backgrounded ("Connection to Indexed Database server lost"), which
  // broke the session until a refresh. Anyone already signed in via IndexedDB is moved across
  // automatically on first load. No popup/redirect sign-in is used, so no resolver is needed.
  auth = initializeAuth(app, { persistence: [browserLocalPersistence, indexedDBLocalPersistence] });
  db = getFirestore(app);
  storage = getStorage(app);
  if (useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8081);
    connectStorageEmulator(storage, '127.0.0.1', 9199);
  }
}

export function requireAuth(): Auth {
  if (!auth) throw new Error('FIREBASE_NOT_CONFIGURED');
  return auth;
}
export function requireDb(): Firestore {
  if (!db) throw new Error('FIREBASE_NOT_CONFIGURED');
  return db;
}
/** Storage holds coach credential documents (Phase 5b) — the only uploads on the platform. */
export function requireStorage(): FirebaseStorage {
  if (!storage) throw new Error('FIREBASE_NOT_CONFIGURED');
  return storage;
}
