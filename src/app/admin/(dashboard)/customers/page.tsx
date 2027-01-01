import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { formatDate, formatIDR } from '@/lib/format';
import { revenueEligible } from '@/lib/order-machine';
import { syncExpired, getSettings } from '@/server/data';
import { getStore } from '@/server/store';
import { normalizeWhatsapp } from '@/lib/format';

export const dynamic = 'force-dynamic';

const CARD = 'rounded-[22px] border border-navy/10 bg-paper shadow-[0_10px_30px_rgba(23,32,51,0.05)]';

export default async function AdminCustomersPage() {
  const store = getStore();
  await syncExpired(store);
  const [orders, locale, settings] = await Promise.all([store.list('orders'), getLocale(), getSettings(store)]);
  void settings;
  const map = new Map<string, { name: string; whatsapp: string; count: number; paid: number; last: string; email?: string }>();
  for (const o of orders) {
    const key = o.customer.whatsapp;
    const existing = map.get(key);
    const paid = revenueEligible(o) ? o.amount : 0;
    if (!existing) {
      map.set(key, { name: o.customer.name, whatsapp: key, count: 1, paid, last: o.createdAt, email: o.customer.email });
    } else {
      existing.count += 1;
      existing.paid += paid;
      if (o.createdAt > existing.last) {
        existing.last = o.createdAt;
        existing.name = o.customer.name;
      }
    }
  }
  const customers = [...map.values()].sort((a, b) => b.last.localeCompare(a.last));

  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Customers</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.customers.title')}</h1>
      <p className="mt-2 max-w-[68ch] text-sm leading-6 text-muted">{t(locale, 'admin.customers.subtitle')}</p>

      <div className={`${CARD} mt-6 overflow-x-auto`}>
        {customers.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted">{t(locale, 'admin.customers.empty')}</p>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                <th className="px-5 py-3.5">{t(locale, 'admin.orders.customer')}</th>
                <th className="px-4 py-3.5">WhatsApp</th>
                <th className="px-4 py-3.5">{t(locale, 'admin.customers.orders')}</th>
                <th className="px-4 py-3.5">{t(locale, 'admin.customers.paid')}</th>
                <th className="px-5 py-3.5">{t(locale, 'admin.customers.last')}</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.whatsapp} className="border-b border-navy/6 last:border-0">
                  <td className="px-5 py-4"><div className="font-semibold text-navy">{c.name}</div>{c.email && <div className="text-[11px] text-muted">{c.email}</div>}</td>
                  <td className="px-4 py-4 font-mono text-[11.5px] text-navy/75">0{normalizeWhatsapp(c.whatsapp).replace(/^62/, '')}</td>
                  <td className="px-4 py-4 font-semibold text-navy">{c.count}</td>
                  <td className="px-4 py-4 font-semibold text-navy">{formatIDR(c.paid)}</td>
                  <td className="px-5 py-4 text-[12px] text-muted">{formatDate(c.last, locale, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
