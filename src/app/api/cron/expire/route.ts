import { NextResponse } from 'next/server';
import { getStore } from '@/server/store';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: 'CRON_SECRET_NOT_SET' }, { status: 503 });
  const header = request.headers.get('authorization') || '';
  if (header !== `Bearer ${secret}`) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  try {
    const expired = await getStore().expireDue(new Date());
    return NextResponse.json({ ok: true, expired });
  } catch (error) {
    console.error('cron expire failed:', error);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
