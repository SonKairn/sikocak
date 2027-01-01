import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { OrderDetailActions } from '@/components/order-detail-actions';
import { getLocale } from '@/lib/locale-server';
import { t, type TranslationKey } from '@/lib/i18n';
import { formatDate, formatIDR, normalizeWhatsapp, pick, waLink } from '@/lib/format';
import { getSettings } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

const CARD = 'rounded-[22px] border border-navy/10 bg-paper shadow-[0_10px_30px_rgba(23,32,51,0.05)]';

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ accessKey: string }> }) {
  const { accessKey } = await params;
  const store = getStore();
  const [order, settings, locale] = await Promise.all([store.get('orders', accessKey), getSettings(store), getLocale()]);
  if (!order) notFound();
  const publication = order.publicationId ? await store.get('published', order.publicationId) : null;

  return (
    <div>
      <Link href="/admin/orders" className="inline-flex items-center gap-2 text-xs font-bold text-muted transition hover:text-navy">
        <ArrowLeft className="h-4 w-4" /> {t(locale, 'admin.orders.back')}
      </Link>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">{t(locale, 'admin.orders.title')}</div>
          <h1 className="mt-2 font-mono text-[clamp(1.7rem,4vw,2.6rem)] font-semibold leading-tight tracking-[-0.02em] text-navy">{order.orderId}</h1>
          <p className="mt-1 text-xs text-muted">{formatDate(order.createdAt, locale, true)}</p>
        </div>
        <span className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold ${order.status === 'REJECTED' || order.status === 'EXPIRED' ? 'bg-wine/10 text-wine' : order.status === 'PUBLISHED' ? 'bg-sage/15 text-sage' : 'bg-navy text-paper'}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" /> {t(locale, `status.${order.status}` as TranslationKey)}
        </span>
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
        <div className="space-y-6">
          <section className={`${CARD} p-5 sm:p-6`}>
            <h2 className="font-display text-[27px] font-medium leading-none text-navy">{t(locale, 'admin.orders.customer')}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{t(locale, 'checkout.name')}</div><div className="mt-1 font-semibold text-navy">{order.customer.name}</div></div>
              <div><div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{t(locale, 'checkout.whatsapp')}</div><div className="mt-1 flex flex-wrap items-center gap-2 font-semibold text-navy">0{order.customer.whatsapp.replace(/^62/, '')}<a href={waLink(order.customer.whatsapp, locale === 'id' ? `Halo ${order.customer.name}, kami dari Gutta Moments mengenai pesanan ${order.orderId}.` : `Hello ${order.customer.name}, this is Gutta Moments about order ${order.orderId}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-[#1f8f5f]/10 px-2.5 py-1 text-[10.5px] font-bold text-[#187a50] transition hover:bg-[#1f8f5f]/20"><MessageCircle className="h-3 w-3" /> WhatsApp</a></div></div>
              <div><div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{t(locale, 'checkout.email')}</div><div className="mt-1 break-all text-[13px] text-navy/80">{order.customer.email || '—'}</div></div>
              <div><div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">WhatsApp (wa.me)</div><div className="mt-1 font-mono text-[12px] text-navy/70">{normalizeWhatsapp(order.customer.whatsapp)}</div></div>
            </div>
            {(order.paymentProofRef || order.rejectionReason) && (
              <div className="mt-5 space-y-3 border-t border-navy/10 pt-4">
                {order.paymentProofRef && <div><div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{t(locale, 'admin.orders.paymentRef')}</div><p className="mt-1 whitespace-pre-wrap text-[13px] leading-6 text-navy/80">{order.paymentProofRef}</p></div>}
                {order.rejectionReason && <div><div className="text-[10px] font-bold uppercase tracking-[0.14em] text-wine">{t(locale, 'admin.orders.rejectReason')}</div><p className="mt-1 whitespace-pre-wrap text-[13px] leading-6 text-wine">{order.rejectionReason}</p></div>}
              </div>
            )}
          </section>

          <section className={`${CARD} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-[27px] font-medium leading-none text-navy">{t(locale, 'admin.orders.customData')}</h2>
              <div className="text-right text-[11px] text-muted">{pick(order.templateName, locale)} · {pick(order.packageName, locale)} · {t(locale, 'checkout.days', { days: order.durationDays })}</div>
            </div>
            <dl className="mt-5 space-y-5">
              {order.fields.map((field) => {
                const value = order.customData[field.key];
                return (
                  <div key={field.key} className="border-b border-navy/8 pb-4 last:border-0 last:pb-0">
                    <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{pick(field.label, locale)}</dt>
                    <dd className="mt-1.5 text-[13.5px] leading-6 text-navy/85">
                      {field.type === 'photos' && Array.isArray(value) ? (
                        <div className="flex flex-wrap gap-3">
                          {value.length === 0 && <span className="text-muted">—</span>}
                          {value.map((url, i) => (
                            <a key={`${url}-${i}`} href={url} target="_blank" rel="noopener noreferrer" className="block h-24 w-24 overflow-hidden rounded-xl border border-navy/10 bg-sand">
                              <img src={url} alt="" className="h-full w-full object-cover vintage-photo" />
                            </a>
                          ))}
                        </div>
                      ) : field.type === 'voice' ? (
                        typeof value === 'string' && value ? <audio controls src={value} className="h-9 w-full max-w-sm" /> : <span className="text-muted">—</span>
                      ) : field.type === 'music' ? (
                        <span>{pick(settings.musicOptions.find((m) => m.id === value)?.name, locale) || String(value || '—')}</span>
                      ) : field.type === 'date' && typeof value === 'string' && value ? (
                        <span>{formatDate(value, locale)}</span>
                      ) : (
                        <span className="whitespace-pre-wrap">{String(value || '—')}</span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>

          <section className={`${CARD} p-5 sm:p-6`}>
            <h2 className="font-display text-[27px] font-medium leading-none text-navy">{t(locale, 'order.timeline')}</h2>
            <ol className="mt-4 space-y-3.5">
              {order.history.map((event, i) => (
                <li key={`${event.status}-${i}`} className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${i === order.history.length - 1 ? 'bg-wine ring-4 ring-wine/10' : 'bg-navy/20'}`} />
                  <div>
                    <div className="text-[12.5px] font-bold text-navy">{t(locale, `status.${event.status}` as TranslationKey)}</div>
                    <div className="text-[11px] text-muted">{formatDate(event.at, locale, true)}{event.note ? ` · ${event.note}` : ''}</div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="xl:sticky xl:top-24">
          <section className={`${CARD} mb-6 overflow-hidden`}>
            <div className="relative aspect-[16/8] bg-sand">
              <img src={order.templateCover} alt="" className="h-full w-full object-cover vintage-photo" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent" />
              <div className="absolute inset-x-5 bottom-4 text-paper">
                <div className="font-display text-[28px] font-medium leading-none">{pick(order.templateName, locale)}</div>
                <div className="mt-1 text-[11px] text-paper/70">{t(locale, 'checkout.days', { days: order.durationDays })} · {formatIDR(order.amount)}{(order.templatePrice || 0) > 0 ? ` (${t(locale, 'template.priceLine')} ${formatIDR(order.templatePrice || 0)})` : ''}</div>
              </div>
            </div>
          </section>
          <OrderDetailActions order={order} publication={publication} adminWhatsapp={settings.adminWhatsapp} />
        </div>
      </div>
    </div>
  );
}
