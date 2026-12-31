import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const requiredEnvVars = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const envKeyNames = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
};

export const missingFirebaseEnvVars = Object.entries(requiredEnvVars)
  .filter(([, value]) => !value || String(value).trim() === '')
  .map(([key]) => envKeyNames[key]);

export const isFirebaseConfigured = missingFirebaseEnvVars.length === 0;

export const firebaseConfigError = isFirebaseConfigured
  ? null
  : `Firebase is not configured. Missing environment variable(s): ${missingFirebaseEnvVars.join(
      ', '
    )}. Copy .env.example to .env and add your Firebase Web App credentials (or set them in Netlify Site settings -> Environment variables).`;

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(requiredEnvVars);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  // Log a clear developer warning without crashing the UI.
  console.warn(`[Masco Config] ${firebaseConfigError}`);
}

export { app, auth, db };
