'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CalendarPlus, ExternalLink, Loader2, MessageCircle } from 'lucide-react';
import type { Order, Publication } from '@/lib/types';
import { deliveryMessage, formatDate, pick, publicGreetingUrl, waLink } from '@/lib/format';
import { isExpired } from '@/lib/order-machine';
import { extendGreetingAction } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';
import { CopyButton } from './copy-button';

export interface PublishedRow {
  order: Order;
  publication: Publication;
}

export function PublishedList({ rows, adminWhatsapp }: { rows: PublishedRow[]; adminWhatsapp: string }) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [origin, setOrigin] = useState('');
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [days, setDays] = useState('3');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function extend(accessKey: string) {
    const n = Number(days);
    if (!Number.isInteger(n) || n < 1 || n > 365) {
      push(locale === 'id' ? 'Jumlah hari harus antara 1 dan 365.' : 'Days must be between 1 and 365.', 'error');
      return;
    }
    setBusy(accessKey);
    try {
      const res = await extendGreetingAction({ accessKey, days: n, note: note.trim() || undefined });
      if (res.ok) {
        push(res.message || t('admin.published.extended'), 'success');
        setOpenKey(null);
        setNote('');
        router.refresh();
      } else push(res.error, 'error');
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  if (rows.length === 0) {
    return <div className="mt-6 rounded-[22px] border border-navy/10 bg-paper p-10 text-center text-sm text-muted">{t('admin.published.empty')}</div>;
  }

  return (
    <div className="mt-6 space-y-4">
      {rows.map(({ order, publication }) => {
        const expired = !publication.active || isExpired(publication.expiresAt);
        const token = order.publicToken || '';
        const url = token ? publicGreetingUrl(origin, token) : '';
        const extendOpen = openKey === order.id;
        return (
          <article key={order.id} className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <div className="hidden h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-sand sm:block">
                  <img src={order.templateCover} alt="" className="h-full w-full object-cover vintage-photo" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11.5px] font-semibold text-navy">{order.orderId}</span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${expired ? 'bg-wine/10 text-wine' : 'bg-sage/15 text-sage'}`}>
                      {expired ? t('status.EXPIRED') : t('status.PUBLISHED')}
                    </span>
                    {publication.extendedDays > 0 && <span className="rounded-full bg-gold/20 px-2.5 py-1 text-[10px] font-bold text-navy">+{publication.extendedDays} {locale === 'id' ? 'hari' : 'days'}</span>}
                  </div>
                  <h3 className="mt-1.5 font-display text-[28px] font-medium leading-none text-navy">{String(order.customData.recipientName || pick(order.templateName, locale))}</h3>
                  <p className="mt-1.5 text-[12px] text-muted">
                    {order.customer.name} · {pick(order.templateName, locale)} · {t('admin.published.expires')}: <b className="text-navy/80">{formatDate(publication.expiresAt, locale, true)}</b>
                  </p>
                  <div className="mt-2 break-all font-mono text-[11px] leading-5 text-wine/85">{url || `/g/${token}`}</div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2 lg:max-w-[330px] lg:justify-end">
                <CopyButton text={url || `/g/${token}`} label={t('admin.published.copyLink')} compact />
                <a href={waLink(adminWhatsapp, deliveryMessage(order, url || `/g/${token}`, locale))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1f8f5f] px-4 py-2 text-[11.5px] font-bold text-white transition hover:bg-[#187a50]">
                  <MessageCircle className="h-3.5 w-3.5" /> {t('admin.published.waDelivery')}
                </a>
                <a href={`/g/${token}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-full border border-navy/15 px-4 py-2 text-[11.5px] font-bold text-navy transition hover:bg-cream">
                  {t('admin.published.open')} <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button type="button" onClick={() => { setOpenKey(extendOpen ? null : order.id); setDays('3'); setNote(''); }} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-wine/30 px-4 py-2 text-[11.5px] font-bold text-wine transition hover:bg-wine hover:text-paper">
                  <CalendarPlus className="h-3.5 w-3.5" /> {t('admin.published.extend')}
                </button>
                <Link href={`/admin/orders/${order.id}`} className="inline-flex items-center justify-center rounded-full px-3 py-2 text-[11.5px] font-bold text-muted underline underline-offset-4 transition hover:text-navy">
                  {t('admin.orders.view')}
                </Link>
              </div>
            </div>

            {extendOpen && (
              <div className="mt-5 grid gap-3 rounded-2xl border border-navy/10 bg-cream/55 p-4 sm:grid-cols-[130px_1fr_auto] sm:items-end">
                <div>
                  <label htmlFor={`days-${order.id}`} className="field-label">{t('admin.published.extendDays')}</label>
                  <input id={`days-${order.id}`} type="number" min={1} max={365} value={days} onChange={(e) => setDays(e.target.value)} className="field-input" />
                </div>
                <div>
                  <label htmlFor={`note-${order.id}`} className="field-label">{t('admin.published.extendNote')}</label>
                  <input id={`note-${order.id}`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className="field-input" placeholder={locale === 'id' ? 'Contoh: permintaan pelanggan' : 'e.g. customer request'} />
                </div>
                <button type="button" onClick={() => extend(order.id)} disabled={busy === order.id} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-xs font-bold text-paper transition hover:bg-navy-soft disabled:opacity-60">
                  {busy === order.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarPlus className="h-4 w-4" />} {t('admin.published.extendConfirm')}
                </button>
                <p className="text-[11px] leading-5 text-muted sm:col-span-3">
                  {locale === 'id' ? 'Jika sudah kedaluwarsa, masa aktif baru dihitung dari sekarang. Link lama aktif kembali.' : 'If already expired, the new period starts from now. The old link becomes active again.'}
                </p>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
