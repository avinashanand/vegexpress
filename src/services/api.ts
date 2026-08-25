// ─────────────────────────────────────────────────────────────────────────────
// VegeExpress data layer — Firebase is the single source of truth.
//
// Every screen imports `api` from here and never cares where the data lives: it all
// lives in Firestore — products, customers, orders, and carts. There is no local
// data fallback; the app requires Firebase config in services/firebase.ts.
//
// The ONLY thing kept on-device is device identity — which customer this device is,
// and whether it is in admin mode — because there is no authentication to key that
// by in the cloud (see SessionContext / the KEYS.customer + KEYS.role cache).
// ─────────────────────────────────────────────────────────────────────────────
import { firebaseApi } from './api.firebase';
import { firebaseReady } from './firebase';

if (!firebaseReady && typeof __DEV__ !== 'undefined' && __DEV__) {
  // Fail loudly in development: without config there is no backend at all now.
  console.warn(
    'VegeExpress: Firebase is not configured — set firebaseConfig in services/firebase.ts. ' +
    'There is no local fallback; the app needs Firestore to run.',
  );
}

export const api = firebaseApi;
export const dataBackend = 'firebase' as const;
