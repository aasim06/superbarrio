import type { App } from "firebase-admin/app";
import type { Firestore } from "firebase-admin/firestore";
import type { Auth } from "firebase-admin/auth";
import type { Storage } from "firebase-admin/storage";

interface FirebaseAdminState {
  app: App | null;
  db: Firestore | null;
  auth: Auth | null;
  storage: Storage | null;
  initFailed: boolean;
  initPromise: Promise<App | null> | null;
}

const globalForFirebaseAdmin = globalThis as unknown as {
  __sbFirebaseAdminState?: FirebaseAdminState;
};

if (!globalForFirebaseAdmin.__sbFirebaseAdminState) {
  globalForFirebaseAdmin.__sbFirebaseAdminState = {
    app: null,
    db: null,
    auth: null,
    storage: null,
    initFailed: false,
    initPromise: null,
  };
}

const state = globalForFirebaseAdmin.__sbFirebaseAdminState;

function getProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    "superbarrio-store"
  );
}

/**
 * Normalizes a PEM private key from environment variables (handles surrounding quotes and escaped \n).
 * Returns null if the value is missing, placeholder text, or not a valid PEM private key block.
 */
export function normalizePrivateKey(raw?: string): string | null {
  if (!raw) return null;
  let key = raw.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  key = key.replace(/\r\n/g, "\n").replace(/\\n/g, "\n").trim();

  if (
    !key.includes("-----BEGIN") ||
    !key.includes("PRIVATE KEY-----") ||
    !key.includes("-----END")
  ) {
    return null;
  }

  return key;
}

export function isFirebaseAdminConfigured(): boolean {
  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  return Boolean(projectId && clientEmail && privateKey);
}

async function ensureAdminApp(): Promise<App | null> {
  if (state.app) return state.app;
  if (state.initFailed) return null;
  if (!isFirebaseAdminConfigured()) return null;

  if (!state.initPromise) {
    state.initPromise = (async () => {
      try {
        const appModule = await import("firebase-admin/app");
        if (appModule.getApps().length > 0) {
          state.app = appModule.getApp();
          return state.app;
        }

        const projectId = getProjectId();
        const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
        const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

        if (!clientEmail || !privateKey) {
          return null;
        }

        state.app = appModule.initializeApp({
          credential: appModule.cert({
            projectId,
            clientEmail,
            privateKey,
          }),
          storageBucket:
            process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ||
            `${projectId}.appspot.com`,
        });

        return state.app;
      } catch (err) {
        state.initFailed = true;
        console.warn("Firebase Admin initialization failed cleanly:", err);
        return null;
      } finally {
        state.initPromise = null;
      }
    })();
  }

  return state.initPromise;
}

export async function getAdminApp(): Promise<App | null> {
  return ensureAdminApp();
}

export async function getAdminDb(): Promise<Firestore | null> {
  if (state.db) return state.db;
  const app = await ensureAdminApp();
  if (!app) return null;

  try {
    const { getFirestore } = await import("firebase-admin/firestore");
    state.db = getFirestore(app);
    return state.db;
  } catch (err) {
    console.warn("Firebase Admin Firestore load failed cleanly:", err);
    return null;
  }
}

export async function getAdminAuth(): Promise<Auth | null> {
  if (state.auth) return state.auth;
  const app = await ensureAdminApp();
  if (!app) return null;

  try {
    const { getAuth } = await import("firebase-admin/auth");
    state.auth = getAuth(app);
    return state.auth;
  } catch (err) {
    console.warn("Firebase Admin Auth load failed cleanly:", err);
    return null;
  }
}

export async function getAdminStorage(): Promise<Storage | null> {
  if (state.storage) return state.storage;
  const app = await ensureAdminApp();
  if (!app) return null;

  try {
    const { getStorage } = await import("firebase-admin/storage");
    state.storage = getStorage(app);
    return state.storage;
  } catch (err) {
    console.warn("Firebase Admin Storage load failed cleanly:", err);
    return null;
  }
}
