import { getApps, initializeApp } from 'firebase/app';
import { Firestore, initializeFirestore } from 'firebase/firestore';

// ─────────────────────────────────────────────────────────────────────────────
//  👉 PASTE YOUR FIREBASE CONFIG HERE
//
//  Firebase console → Project settings (⚙) → "Your apps" → Web app → SDK setup
//  and configuration → copy the `firebaseConfig` object and replace the values below.
//  Nothing else in the app needs to change — once real values are in, VegeExpress
//  automatically switches from on-device storage to your shared Firestore database.
// ─────────────────────────────────────────────────────────────────────────────
export const firebaseConfig = {
  apiKey: 'PASTE_ME',
  authDomain: 'PASTE_ME',
  projectId: 'PASTE_ME',
  storageBucket: 'PASTE_ME',
  messagingSenderId: 'PASTE_ME',
  appId: 'PASTE_ME',
};

// True once real config is pasted in. Until then the app keeps running on local storage.
export const firebaseReady =
  !!firebaseConfig.projectId && firebaseConfig.projectId !== 'PASTE_ME';

let _db: Firestore | null = null;
if (firebaseReady) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  // Long-polling avoids the streaming-connection issues Firestore hits inside Expo Go / RN.
  _db = initializeFirestore(app, { experimentalForceLongPolling: true });
}

export const db = _db;
