import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock,
  Copy,
  ImageOff,
  Lock,
  MessageCircle,
} from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { PaymentActions } from '@/components/payment-actions';
import { getLocale } from '@/lib/locale-server';
import { t, type TranslationKey } from '@/lib/i18n';
import {
  formatDate,
  formatIDR,
  displayWhatsapp,
  paymentMessage,
  pick,
  publicGreetingUrl,
  getSiteUrl,
  waLink,
} from '@/lib/format';
import { isExpired } from '@/lib/order-machine';
import { getSettings } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pesanan / Order',
  robots: { index: false, follow: false, nocache: true },
};

const STEPS: { status: string; label: string }[] = [
  { status: 'PENDING', label: 'order.step1' },
  { status: 'WAITING_PAYMENT', label: 'order.step2' },
  { status: 'PAYMENT_REVIEW', label: 'order.step3' },
];

export default async function OrderPage({ params }: { params: Promise<{ accessKey: string }> }) {
  const { accessKey } = await params;
  const store = getStore();
  const [order, settings, locale, siteUrl] = await Promise.all([
    store.get('orders', accessKey),
    getSettings(store),
    getLocale(),
    getSiteUrl(),
  ]);
  if (!order) notFound();
  const publication = order.publicationId ? await store.get('published', order.publicationId) : null;
  const activePublication = Boolean(publication && publication.active && !isExpired(publication.expiresAt));
  const effectiveStatus = order.status === 'PUBLISHED' && !activePublication ? 'EXPIRED' : order.status;
  const statusLabel = t(locale, `status.${effectiveStatus}` as TranslationKey);
  const wa = waLink(settings.adminWhatsapp, paymentMessage(order, locale));
  const greetingUrl = order.publicToken ? publicGreetingUrl(siteUrl, order.publicToken) : '';
  const showPayment = ['PENDING', 'WAITING_PAYMENT', 'PAYMENT_REVIEW', 'REJECTED', 'APPROVED'].includes(effectiveStatus);

  return (
    <div className="paper-grain min-h-[75vh] pb-24">
      <div className="mx-auto max-w-[1120px] px-5 pt-12 sm:px-8 sm:pt-16">
        <div className="max-w-3xl">
          <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t(locale, 'order.eyebrow')}</div>
          <h1 className="mt-4 font-display text-[clamp(2.8rem,6vw,4.7rem)] font-medium leading-[0.9] tracking-[-0.025em] text-navy">
            {t(locale, 'order.title')}
          </h1>
          <p className="mt-5 max-w-[58ch] text-[15px] leading-7 text-muted">{t(locale, 'order.body')}</p>
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-navy/10 bg-paper px-4 py-2.5 text-sm font-bold text-navy">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{t(locale, 'order.id')}</span>
            {order.orderId}
          </span>
          <CopyButton text={order.orderId} compact />
          <span
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold ${
              effectiveStatus === 'REJECTED' || effectiveStatus === 'EXPIRED'
                ? 'bg-wine/10 text-wine'
                : effectiveStatus === 'PUBLISHED'
                  ? 'bg-sage/15 text-sage'
                  : effectiveStatus === 'APPROVED'
                    ? 'bg-gold/20 text-navy'
                    : 'bg-navy text-paper'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {statusLabel}
          </span>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="space-y-6">
            {effectiveStatus === 'PUBLISHED' && greetingUrl && publication && (
              <section className="overflow-hidden rounded-[26px] bg-navy p-7 text-paper shadow-2xl shadow-navy/20 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gold text-navy"><Check className="h-5 w-5" strokeWidth={2.4} /></span>
                  <h2 className="font-display text-[34px] font-medium leading-none">{t(locale, 'order.published')}</h2>
                </div>
                <p className="mt-4 text-sm leading-7 text-paper/70">
                  {t(locale, 'order.publishedBody', { date: formatDate(publication.expiresAt, locale, true) })}
                </p>
                <div className="mt-5 rounded-2xl border border-paper/15 bg-paper/8 p-4">
                  <div className="break-all font-mono text-[11.5px] leading-5 text-gold">{greetingUrl}</div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <CopyButton text={greetingUrl} label={t(locale, 'order.copyLink')} className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-xs font-bold text-navy transition hover:bg-white" />
                    <Link href={`/g/${order.publicToken}`} target="_blank" className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-4 py-2.5 text-xs font-bold text-paper transition hover:bg-paper/10">
                      {t(locale, 'order.openGreeting')} <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </section>
            )}

            {effectiveStatus === 'EXPIRED' && (
              <section className="rounded-[26px] border border-wine/20 bg-paper p-7 shadow-[0_14px_40px_rgba(23,32,51,0.07)] sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-wine/10 text-wine"><Clock className="h-5 w-5" /></span>
                  <h2 className="font-display text-[32px] font-medium leading-none text-navy">{t(locale, 'order.expired')}</h2>
                </div>
                <p className="mt-4 text-sm leading-7 text-muted">{t(locale, 'order.expiredBody')}</p>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-wine px-5 py-3.5 text-xs font-bold text-paper transition hover:bg-wine-dark">
                  <MessageCircle className="h-4 w-4" /> {t(locale, 'footer.contact')}
                </a>
              </section>
            )}

            {effectiveStatus === 'REJECTED' && (
              <section className="rounded-[26px] border border-wine/25 bg-wine/[0.06] p-6 sm:p-7">
                <div className="flex items-center gap-3 text-wine">
                  <CircleAlert className="h-5 w-5" />
                  <h2 className="font-display text-[30px] font-medium leading-none">{t(locale, 'order.rejected')}</h2>
                </div>
                <p className="mt-3 text-sm leading-7 text-navy/80">
                  {t(locale, 'order.rejectedBody', { reason: order.rejectionReason || '—' })}
                </p>
              </section>
            )}

            {showPayment && (
              <section className="rounded-[26px] border border-navy/10 bg-paper p-5 shadow-[0_14px_40px_rgba(23,32,51,0.07)] sm:p-7">
                <h2 className="font-display text-[32px] font-medium leading-none text-navy">{t(locale, 'order.payment')}</h2>
                <p className="mt-3 text-sm leading-7 text-muted">{t(locale, 'order.paymentBody')}</p>
                <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div className="grid h-52 w-52 shrink-0 place-items-center overflow-hidden rounded-2xl border border-navy/10 bg-cream">
                    {settings.qrisImageUrl ? (
                      <img src={settings.qrisImageUrl} alt="QRIS" className="h-full w-full object-contain" />
                    ) : (
                      <div className="flex flex-col items-center gap-2 px-5 text-center text-[11.5px] leading-5 text-muted">
                        <ImageOff className="h-6 w-6" />
                        {t(locale, 'order.qrisMissing')}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-end justify-between gap-3 border-b border-navy/10 pb-3">
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{t(locale, 'checkout.total')}</span>
                      <span className="font-display text-[38px] font-semibold leading-none text-navy">{formatIDR(order.amount)}</span>
                    </div>
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-[11px] font-bold text-navy">
                      <MessageCircle className="h-3.5 w-3.5 text-wine" /> Admin: {displayWhatsapp(settings.adminWhatsapp)}
                    </p>
                    <div className="mt-4">
                      <PaymentActions accessKey={order.id} waHref={wa} status={order.status} />
                      <p className="mt-2.5 text-center text-[11px] leading-5 text-muted">{t(locale, 'order.waHelp')}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-cream/70 p-5">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-wine">{t(locale, 'order.instructions')}</h3>
                  <ol className="mt-3 space-y-2.5 text-[12.5px] leading-5 text-muted">
                    <li className="flex gap-3"><b className="text-navy">1</b> {t(locale, 'order.step1')}</li>
                    <li className="flex gap-3"><b className="text-navy">2</b> {t(locale, 'order.step2')}</li>
                    <li className="flex gap-3"><b className="text-navy">3</b> {t(locale, 'order.step3')}</li>
                    <li className="flex gap-3"><b className="text-navy">4</b> {t(locale, 'order.step4')}</li>
                  </ol>
                </div>
                {effectiveStatus === 'PAYMENT_REVIEW' && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-gold/15 px-4 py-3 text-xs font-semibold text-navy">
                    <Clock className="h-4 w-4" /> {locale === 'id' ? 'Admin sedang memeriksa bukti pembayaranmu. Tidak perlu mengirim ulang.' : 'The admin is checking your payment proof. No need to send it again.'}
                  </div>
                )}
                {effectiveStatus === 'APPROVED' && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-sage/15 px-4 py-3 text-xs font-semibold text-navy">
                    <Check className="h-4 w-4 text-sage" /> {locale === 'id' ? 'Pembayaran sudah disetujui. Greeting sedang disiapkan untuk diterbitkan admin.' : 'Payment is approved. The admin is preparing the greeting for publication.'}
                  </div>
                )}
              </section>
            )}

            <div className="flex items-start gap-2.5 rounded-2xl border border-navy/10 bg-paper/60 px-4 py-3.5 text-[11.5px] leading-5 text-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {t(locale, 'order.privateNote')}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="overflow-hidden rounded-[26px] border border-navy/10 bg-paper shadow-[0_14px_40px_rgba(23,32,51,0.07)]">
              <div className="relative aspect-[16/9] bg-sand">
                <img src={order.templateCover} alt="" className="h-full w-full object-cover vintage-photo" />
              </div>
              <div className="p-6">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-wine">{pick(order.packageName, locale)} · {t(locale, 'checkout.days', { days: order.durationDays })}</div>
                <h2 className="mt-2 font-display text-[32px] font-medium leading-none text-navy">{pick(order.templateName, locale)}</h2>
                <dl className="mt-5 space-y-3 border-t border-navy/10 pt-5 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-muted">{locale === 'id' ? 'Untuk' : 'For'}</dt><dd className="font-bold text-navy">{String(order.customData.recipientName || '—')}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted">{locale === 'id' ? 'Dari' : 'From'}</dt><dd className="font-bold text-navy">{String(order.customData.senderName || '—')}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted">{locale === 'id' ? 'Tanggal istimewa' : 'Special date'}</dt><dd className="font-bold text-navy">{order.customData.specialDate ? formatDate(String(order.customData.specialDate), locale) : '—'}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted">{t(locale, 'checkout.duration')}</dt><dd className="font-bold text-navy">{t(locale, 'checkout.days', { days: order.durationDays })}</dd></div>
                  {(order.templatePrice || 0) > 0 && (
                    <div className="flex justify-between gap-4"><dt className="text-muted">{t(locale, 'template.priceLine')}</dt><dd className="font-bold text-navy">{formatIDR(order.templatePrice || 0)}</dd></div>
                  )}
                  <div className="flex justify-between gap-4"><dt className="text-muted">{locale === 'id' ? 'Dibuat' : 'Created'}</dt><dd className="font-bold text-navy">{formatDate(order.createdAt, locale, true)}</dd></div>
                </dl>
              </div>
            </div>

            <div className="rounded-[26px] border border-navy/10 bg-paper p-6 shadow-[0_14px_40px_rgba(23,32,51,0.07)]">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">{t(locale, 'order.timeline')}</h3>
              <ol className="mt-4 space-y-4">
                {order.history.map((event, i) => (
                  <li key={`${event.status}-${i}`} className="flex gap-3">
                    <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${i === order.history.length - 1 ? 'bg-wine ring-4 ring-wine/10' : 'bg-navy/25'}`} />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold text-navy">{t(locale, `status.${event.status}` as TranslationKey)}</div>
                      <div className="text-[11px] text-muted">{formatDate(event.at, locale, true)}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
