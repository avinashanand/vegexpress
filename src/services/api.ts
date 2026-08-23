// ─────────────────────────────────────────────────────────────────────────────
// VegeExpress data layer — single entry point for the whole app.
//
// Screens import `api` from here and never care where the data lives. Until you
// paste real Firebase config into services/firebase.ts, this uses on-device
// storage (api.local.ts). The moment firebaseConfig is filled, it switches to the
// shared Firestore database (api.firebase.ts) — no screen changes required.
// ─────────────────────────────────────────────────────────────────────────────
import { localApi } from './api.local';
import { firebaseApi } from './api.firebase';
import { firebaseReady } from './firebase';

export const api: typeof localApi = firebaseReady ? (firebaseApi as typeof localApi) : localApi;

export const dataBackend = firebaseReady ? 'firebase' : 'local';
