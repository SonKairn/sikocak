import { NextResponse } from 'next/server';
import { AppError, ConflictError, NotFoundError, SetupError } from '@/lib/errors';
import { canCustomerStartPayment } from '@/lib/order-machine';
import { getStore } from '@/server/store';
import { SERVER_TIME } from '@/server/store/types';

export const runtime = 'nodejs';

export async function POST(_request: Request, ctx: { params: Promise<{ accessKey: string }> }) {
  try {
    const { accessKey } = await ctx.params;
    const store = getStore();
    const order = await store.get('orders', accessKey);
    if (!order) throw new NotFoundError('ORDER_NOT_FOUND');
    if (order.status === 'WAITING_PAYMENT') return NextResponse.json({ ok: true, status: order.status });
    if (!canCustomerStartPayment(order.status)) {
      return NextResponse.json({ ok: true, status: order.status });
    }
    const marker = SERVER_TIME as unknown as string;
    const updated = await store.updateOrderAtomic(
      accessKey,
      ['PENDING'],
      { status: 'WAITING_PAYMENT', waitingAt: marker },
      { status: 'WAITING_PAYMENT', at: marker, note: 'Customer opened payment instructions' },
    );
    return NextResponse.json({ ok: true, status: updated.status });
  } catch (error) {
    if (error instanceof ConflictError) return NextResponse.json({ ok: true, status: 'WAITING_PAYMENT' });
    if (error instanceof NotFoundError) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
    if (error instanceof SetupError) return NextResponse.json({ error: 'SETUP_REQUIRED', missing: error.missing }, { status: 503 });
    if (error instanceof AppError) return NextResponse.json({ error: error.code }, { status: error.status });
    console.error('waiting route failed:', error);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
