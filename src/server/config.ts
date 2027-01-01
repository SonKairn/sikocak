export type Backend = 'firebase' | 'mock';

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );
}

export function isFirebaseWebConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  );
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
  );
}

export function isMockAllowedHere(): boolean {
  if (process.env.NODE_ENV !== 'production') return true;
  return process.env.ALLOW_MOCK_IN_PRODUCTION === 'true';
}

/**
 * Backend choice:
 * - Explicit DATA_BACKEND=firebase|mock wins.
 * - In production the default is real Firebase. Missing keys never fall back to mock.
 * - In development/test the default is mock until Firebase keys exist.
 */
export function getBackend(): Backend {
  const requested = (process.env.DATA_BACKEND || '').trim().toLowerCase();
  if (requested === 'mock') {
    if (!isMockAllowedHere()) {
      throw new Error('DATA_BACKEND=mock is blocked in production.');
    }
    return 'mock';
  }
  if (requested === 'firebase') return 'firebase';
  if (process.env.NODE_ENV === 'production') return 'firebase';
  return isFirebaseAdminConfigured() ? 'firebase' : 'mock';
}

export function isMockBackend(): boolean {
  try {
    return getBackend() === 'mock';
  } catch {
    return false;
  }
}

export function getMissingFirebaseAdminVars(): string[] {
  const missing: string[] = [];
  if (!process.env.FIREBASE_PROJECT_ID) missing.push('FIREBASE_PROJECT_ID');
  if (!process.env.FIREBASE_CLIENT_EMAIL) missing.push('FIREBASE_CLIENT_EMAIL');
  if (!process.env.FIREBASE_PRIVATE_KEY) missing.push('FIREBASE_PRIVATE_KEY');
  return missing;
}

export function getMissingFirebaseWebVars(): string[] {
  const missing: string[] = [];
  if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) missing.push('NEXT_PUBLIC_FIREBASE_API_KEY');
  if (!process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN) missing.push('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN');
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) missing.push('NEXT_PUBLIC_FIREBASE_PROJECT_ID');
  if (!process.env.NEXT_PUBLIC_FIREBASE_APP_ID) missing.push('NEXT_PUBLIC_FIREBASE_APP_ID');
  return missing;
}

export function getMissingCloudinaryVars(): string[] {
  const missing: string[] = [];
  if (!process.env.CLOUDINARY_CLOUD_NAME) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!process.env.CLOUDINARY_API_KEY) missing.push('CLOUDINARY_API_KEY');
  if (!process.env.CLOUDINARY_API_SECRET) missing.push('CLOUDINARY_API_SECRET');
  return missing;
}
