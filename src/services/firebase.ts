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
  apiKey: 'AIzaSyAgi0tYBAYxAmBm8Kn0-qyP-BARkDTnpn4',
  authDomain: 'vegeexpress-b0884.firebaseapp.com',
  projectId: 'vegeexpress-b0884',
  storageBucket: 'vegeexpress-b0884.firebasestorage.app',
  messagingSenderId: '1084758652246',
  appId: '1:1084758652246:web:26a5a6be37cf4fac3fd2f7',
  measurementId: 'G-WTVEBT6CXQ',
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
