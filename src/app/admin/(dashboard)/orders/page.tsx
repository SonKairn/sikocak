import { OrdersTable } from '@/components/orders-table';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { syncExpired } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const store = getStore();
  await syncExpired(store);
  const [orders, locale] = await Promise.all([store.list('orders'), getLocale()]);
  orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Orders</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.orders.title')}</h1>
      <p className="mt-2 text-sm text-muted">{t(locale, 'admin.orders.subtitle')}</p>
      <div className="mt-6">
        <OrdersTable orders={orders} />
      </div>
    </div>
  );
}
