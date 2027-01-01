import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MS,
  createMockSessionValue,
  mockAdminCredentials,
  sessionCookieOptions,
} from '@/lib/auth';
import { getBackend, isFirebaseAdminConfigured } from '@/server/config';
import { getAdminAuth } from '@/server/firebase';
import { getStore } from '@/server/store';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { idToken?: string; email?: string; password?: string }
      | null;
    const backend = getBackend();

    if (backend === 'mock') {
      const expected = mockAdminCredentials();
      if (!body?.email || !body?.password || body.email.trim().toLowerCase() !== expected.email.toLowerCase() || body.password !== expected.password) {
        return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
      }
      const res = NextResponse.json({ ok: true, mode: 'mock' });
      res.cookies.set(SESSION_COOKIE, createMockSessionValue(expected.email), sessionCookieOptions());
      return res;
    }

    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json({ error: 'SETUP_FIREBASE' }, { status: 503 });
    }
    if (!body?.idToken) return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
    const decoded = await getAdminAuth().verifyIdToken(body.idToken);
    const store = getStore();
    const admin = await store.get('admins', decoded.uid);
    if (!admin) {
      return NextResponse.json({ error: 'NOT_ADMIN' }, { status: 403 });
    }
    const sessionCookie = await getAdminAuth().createSessionCookie(body.idToken, { expiresIn: SESSION_MS });
    const res = NextResponse.json({ ok: true, mode: 'firebase' });
    res.cookies.set(SESSION_COOKIE, sessionCookie, sessionCookieOptions());
    return res;
  } catch (error) {
    console.error('Session login failed:', error);
    return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  return res;
}
