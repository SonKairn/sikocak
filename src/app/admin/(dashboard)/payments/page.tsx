import Link from 'next/link';
import { Check, Clock, MessageCircle } from 'lucide-react';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { formatDate, formatIDR, pick } from '@/lib/format';
import { syncExpired } from '@/server/data';
import { getStore } from '@/server/store';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

const CARD = 'rounded-[22px] border border-navy/10 bg-paper shadow-[0_10px_30px_rgba(23,32,51,0.05)]';

function QueueCard({ order, locale, mode }: { order: Order; locale: 'id' | 'en'; mode: 'review' | 'waiting' }) {
  const review = mode === 'review';
  return (
    <article className={`${CARD} flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}>
      <div className="flex min-w-0 items-start gap-4">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${review ? 'bg-gold/25 text-navy' : 'bg-navy/8 text-navy'}`}>
          {review ? <Clock className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11.5px] font-semibold text-navy">{order.orderId}</span>
            <span className="text-[11px] text-muted">· {formatDate(order.createdAt, locale, true)}</span>
          </div>
          <div className="mt-1 font-semibold text-navy">{order.customer.name} <span className="font-normal text-muted">· 0{order.customer.whatsapp.replace(/^62/, '')}</span></div>
          <div className="mt-1 text-[12px] text-navy/70">{pick(order.templateName, locale)} · {pick(order.packageName, locale)} · <b className="text-navy">{formatIDR(order.amount)}</b></div>
          {order.paymentProofRef ? (
            <p className="mt-2 rounded-lg bg-cream/70 px-3 py-2 text-[11.5px] leading-5 text-navy/75">{order.paymentProofRef}</p>
          ) : (
            <p className="mt-2 text-[11px] italic text-muted">{review ? (locale === 'id' ? 'Belum ada referensi bukti. Periksa chat WhatsApp admin.' : 'No proof reference yet. Check the admin WhatsApp chat.') : (locale === 'id' ? 'Belum ada bukti yang dikirim.' : 'No proof sent yet.')}</p>
          )}
        </div>
      </div>
      <Link href={`/admin/orders/${order.id}`} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition ${review ? 'bg-wine text-paper shadow-lg shadow-wine/15 hover:bg-wine-dark' : 'border border-navy/15 text-navy hover:bg-cream'}`}>
        {review ? <><Check className="h-4 w-4" /> {t(locale, 'admin.payments.check')}</> : t(locale, 'admin.orders.view')}
      </Link>
    </article>
  );
}

export default async function AdminPaymentsPage() {
  const store = getStore();
  await syncExpired(store);
  const [ordersRaw, locale] = await Promise.all([store.list('orders'), getLocale()]);
  const orders = [...ordersRaw].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const review = orders.filter((o) => o.status === 'PAYMENT_REVIEW');
  const waiting = orders.filter((o) => ['PENDING', 'WAITING_PAYMENT'].includes(o.status));

  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Payment Verification</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.payments.title')}</h1>
      <p className="mt-2 max-w-[72ch] text-sm leading-6 text-muted">{t(locale, 'admin.payments.subtitle')}</p>

      <section className="mt-8">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t(locale, 'admin.payments.queue')}</h2>
          <span className="rounded-full bg-wine px-2.5 py-1 text-[11px] font-bold text-paper">{review.length}</span>
        </div>
        {review.length === 0 ? (
          <div className={`${CARD} mt-4 flex items-center gap-3 p-6 text-sm text-muted`}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-sage/15 text-sage"><Check className="h-5 w-5" /></span>
            {t(locale, 'admin.payments.empty')}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {review.map((o) => <QueueCard key={o.id} order={o} locale={locale} mode="review" />)}
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t(locale, 'admin.payments.waitingSection')}</h2>
          <span className="rounded-full bg-navy/10 px-2.5 py-1 text-[11px] font-bold text-navy">{waiting.length}</span>
        </div>
        {waiting.length === 0 ? (
          <p className="mt-4 text-sm text-muted">—</p>
        ) : (
          <div className="mt-4 space-y-3">
            {waiting.map((o) => <QueueCard key={o.id} order={o} locale={locale} mode="waiting" />)}
          </div>
        )}
      </section>
    </div>
  );
}
