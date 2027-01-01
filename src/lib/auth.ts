import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getBackend, isFirebaseAdminConfigured, isMockAllowedHere } from '@/server/config';
import { getAdminAuth } from '@/server/firebase';
import { getStore } from '@/server/store';

export const SESSION_COOKIE = 'gm_admin';
const SESSION_MS = 5 * 24 * 60 * 60 * 1000;

export interface AdminSession {
  uid: string;
  email: string;
}

export function mockAdminCredentials(): { email: string; password: string } {
  return {
    email: process.env.MOCK_ADMIN_EMAIL || 'admin@guttamoments.local',
    password: process.env.MOCK_ADMIN_PASSWORD || 'gutta-local-admin',
  };
}

function mockSecret(): string {
  return process.env.MOCK_SESSION_SECRET || `${mockAdminCredentials().password}::gutta-moments-local-session`;
}

export function createMockSessionValue(email: string): string {
  const body = Buffer.from(email, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', mockSecret()).update(body).digest('base64url');
  return `mock.${body}.${sig}`;
}

export function verifyMockSessionValue(value: string): AdminSession | null {
  if (!isMockAllowedHere()) return null;
  const parts = value.split('.');
  if (parts.length !== 3 || parts[0] !== 'mock') return null;
  const body = parts[1];
  const expected = crypto.createHmac('sha256', mockSecret()).update(body).digest('base64url');
  const a = Buffer.from(parts[2]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const email = Buffer.from(body, 'base64url').toString('utf8');
  if (email !== mockAdminCredentials().email) return null;
  return { uid: 'mock-admin', email };
}

/** Verify the current admin session on the server. Never trust the cookie alone. */
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const jar = await cookies();
    const value = jar.get(SESSION_COOKIE)?.value;
    if (!value) return null;
    if (getBackend() === 'mock') return verifyMockSessionValue(value);
    if (!isFirebaseAdminConfigured()) return null;
    const decoded = await getAdminAuth().verifySessionCookie(value, true);
    const store = getStore();
    const admin = await store.get('admins', decoded.uid);
    if (!admin) return null;
    return { uid: decoded.uid, email: decoded.email || admin.email || '' };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  return session;
}

export async function requireAdminForApi(): Promise<AdminSession | null> {
  return getAdminSession();
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: Math.floor(SESSION_MS / 1000),
  };
}

export { SESSION_MS };
