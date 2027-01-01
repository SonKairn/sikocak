import { PublishedList, type PublishedRow } from '@/components/published-list';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { getSettings, syncExpired } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminPublishedPage() {
  const store = getStore();
  await syncExpired(store);
  const [orders, publications, settings, locale] = await Promise.all([
    store.list('orders'),
    store.list('published'),
    getSettings(store),
    getLocale(),
  ]);
  const pubByOrder = new Map(publications.map((p) => [p.orderDocId, p]));
  const rows: PublishedRow[] = orders
    .filter((o) => o.publicationId && pubByOrder.has(o.id))
    .map((o) => ({ order: o, publication: pubByOrder.get(o.id)! }))
    .sort((a, b) => b.publication.createdAt.localeCompare(a.publication.createdAt));

  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Published Greetings</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.published.title')}</h1>
      <p className="mt-2 max-w-[72ch] text-sm leading-6 text-muted">{t(locale, 'admin.published.subtitle')}</p>
      <PublishedList rows={rows} adminWhatsapp={settings.adminWhatsapp} />
    </div>
  );
}
