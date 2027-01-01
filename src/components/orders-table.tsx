'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Order, OrderStatus } from '@/lib/types';
import { formatDate, formatIDR, pick } from '@/lib/format';
import { ORDER_STATUSES } from '@/lib/order-machine';
import { useI18n } from './providers';

export function OrdersTable({ orders }: { orders: Order[] }) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'ALL' | OrderStatus>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (status !== 'ALL' && o.status !== status) return false;
      if (!q) return true;
      const haystack = [
        o.orderId,
        o.customer.name,
        o.customer.whatsapp,
        o.customer.email || '',
        pick(o.templateName, 'id'),
        pick(o.templateName, 'en'),
        String(o.customData.recipientName || ''),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, query, status]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('admin.orders.searchPlaceholder')}
            className="field-input pl-11"
            aria-label={t('common.search')}
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as 'ALL' | OrderStatus)} className="field-input sm:w-[220px]" aria-label={t('order.status')}>
          <option value="ALL">{t('common.all')}</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{t(`status.${s}`)}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 overflow-x-auto rounded-[22px] border border-navy/10 bg-paper shadow-[0_10px_30px_rgba(23,32,51,0.05)]">
        {filtered.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted">{t('admin.orders.empty')}</p>
        ) : (
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">{t('admin.orders.customer')}</th>
                <th className="px-4 py-3.5">{t('admin.orders.template')}</th>
                <th className="px-4 py-3.5">{t('admin.orders.package')}</th>
                <th className="px-4 py-3.5">{t('checkout.total')}</th>
                <th className="px-4 py-3.5">{t('order.status')}</th>
                <th className="px-5 py-3.5 text-right">{t('admin.orders.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-b border-navy/6 last:border-0 hover:bg-cream/45">
                  <td className="px-5 py-4 align-top">
                    <div className="font-mono text-[11.5px] font-semibold text-navy">{o.orderId}</div>
                    <div className="mt-1 text-[10.5px] text-muted">{formatDate(o.createdAt, locale, true)}</div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="font-semibold text-navy">{o.customer.name}</div>
                    <div className="mt-0.5 text-[11px] text-muted">0{o.customer.whatsapp.replace(/^62/, '')}</div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="text-[12.5px] font-semibold text-navy">{pick(o.templateName, locale)}</div>
                    <div className="mt-0.5 text-[11px] text-muted">{locale === 'id' ? 'Untuk' : 'For'} {String(o.customData.recipientName || '—')}</div>
                  </td>
                  <td className="px-4 py-4 align-top text-[12.5px] text-navy/75">{pick(o.packageName, locale)}<div className="text-[11px] text-muted">{t('checkout.days', { days: o.durationDays })}</div></td>
                  <td className="px-4 py-4 align-top font-bold text-navy">{formatIDR(o.amount)}</td>
                  <td className="px-4 py-4 align-top">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${o.status === 'REJECTED' || o.status === 'EXPIRED' ? 'bg-wine/10 text-wine' : o.status === 'PUBLISHED' ? 'bg-sage/15 text-sage' : o.status === 'PAYMENT_REVIEW' ? 'bg-gold/25 text-navy' : 'bg-cream text-navy/75'}`}>
                      {t(`status.${o.status}`)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right align-top">
                    <Link href={`/admin/orders/${o.id}`} className="inline-flex items-center rounded-full border border-navy/15 px-3.5 py-2 text-[11px] font-bold text-navy transition hover:bg-cream">
                      {t('admin.orders.view')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="mt-3 text-[11px] text-muted">{filtered.length} / {orders.length} {locale === 'id' ? 'pesanan' : 'orders'}</p>
    </div>
  );
}
