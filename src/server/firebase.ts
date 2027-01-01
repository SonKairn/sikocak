import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { SetupError } from '@/lib/errors';
import { getMissingFirebaseAdminVars } from './config';

const APP_NAME = 'gutta-moments-admin';

function adminApp(): App {
  const existing = getApps().find((a) => a.name === APP_NAME);
  if (existing) return existing;
  const missing = getMissingFirebaseAdminVars();
  if (missing.length) throw new SetupError(missing);
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '')
    .replace(/^"|"$/g, '')
    .replace(/\\n/g, '\n');
  try {
    return initializeApp(
      {
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey,
        }),
        projectId: process.env.FIREBASE_PROJECT_ID,
      },
      APP_NAME,
    );
  } catch (error) {
    console.error('Firebase Admin initialisation failed:', error);
    throw new SetupError(['FIREBASE_PRIVATE_KEY (invalid format)']);
  }
}

export function getAdminDb(): Firestore {
  return getFirestore(adminApp());
}

export function getAdminAuth(): Auth {
  return getAuth(adminApp());
}
