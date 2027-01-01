import { headers } from 'next/headers';

/** Origin of the current request, used for bundled template images in the sandboxed iframe. */
export async function getRequestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
  const local = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const proto = h.get('x-forwarded-proto') || (local ? 'http' : 'https');
  return `${proto}://${host}`;
}
