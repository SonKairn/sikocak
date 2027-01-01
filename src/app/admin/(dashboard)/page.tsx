import Link from 'next/link';
import { ArrowUpRight, Check, CircleAlert, Clock, MessageCircle } from 'lucide-react';
import { InstallSeedButton } from '@/components/install-seed-button';
import { getLocale } from '@/lib/locale-server';
import { t, type TranslationKey } from '@/lib/i18n';
import { formatDate, formatIDR, pick } from '@/lib/format';
import { isExpired, revenueEligible } from '@/lib/order-machine';
import { SITE_TIMEZONE } from '@/lib/constants';
import { getMissingCloudinaryVars, getMissingFirebaseAdminVars, getMissingFirebaseWebVars, isCloudinaryConfigured } from '@/server/config';
import { syncExpired } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

const CARD = 'rounded-[22px] border border-navy/10 bg-paper shadow-[0_10px_30px_rgba(23,32,51,0.05)]';

export default async function AdminOverviewPage() {
  const store = getStore();
  await syncExpired(store);
  const [ordersRaw, pubs, templates, moments, packages, locale] = await Promise.all([
    store.list('orders'),
    store.list('published'),
    store.list('templates'),
    store.list('moments'),
    store.list('packages'),
    getLocale(),
  ]);
  const orders = [...ordersRaw].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const starterTemplate = templates.find((item) => item.slug === 'menara-senja');
  const paid = orders.filter((o) => revenueEligible(o));
  const revenue = paid.reduce((sum, o) => sum + o.amount, 0);
  const now = new Date();
  const monthKey = new Intl.DateTimeFormat('en-CA', { timeZone: SITE_TIMEZONE, year: 'numeric', month: '2-digit' }).format(now);
  const thisMonth = paid
    .filter((o) => o.approvedAt && new Intl.DateTimeFormat('en-CA', { timeZone: SITE_TIMEZONE, year: 'numeric', month: '2-digit' }).format(new Date(o.approvedAt)) === monthKey)
    .reduce((sum, o) => sum + o.amount, 0);

  const months: { label: string; key: string; total: number }[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 15));
    const key = new Intl.DateTimeFormat('en-CA', { timeZone: SITE_TIMEZONE, year: 'numeric', month: '2-digit' }).format(d);
    const label = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', { month: 'short' }).format(d);
    const total = paid
      .filter((o) => o.approvedAt && new Intl.DateTimeFormat('en-CA', { timeZone: SITE_TIMEZONE, year: 'numeric', month: '2-digit' }).format(new Date(o.approvedAt)) === key)
      .reduce((sum, o) => sum + o.amount, 0);
    months.push({ label, key, total });
  }
  const maxMonth = Math.max(1, ...months.map((m) => m.total));

  const stats: { label: string; value: string; icon: typeof Clock; tone: string }[] = [
    { label: t(locale, 'admin.overview.totalOrders'), value: String(orders.length), icon: Clock, tone: 'bg-navy/8 text-navy' },
    { label: t(locale, 'admin.overview.pendingPayments'), value: String(orders.filter((o) => ['PENDING', 'WAITING_PAYMENT'].includes(o.status)).length), icon: MessageCircle, tone: 'bg-gold/20 text-navy' },
    { label: t(locale, 'admin.overview.review'), value: String(orders.filter((o) => o.status === 'PAYMENT_REVIEW').length), icon: CircleAlert, tone: 'bg-wine/10 text-wine' },
    { label: t(locale, 'admin.overview.approved'), value: String(paid.length), icon: Check, tone: 'bg-sage/15 text-sage' },
    { label: t(locale, 'admin.overview.published'), value: String(orders.filter((o) => ['PUBLISHED', 'EXPIRED'].includes(o.status)).length), icon: ArrowUpRight, tone: 'bg-navy/8 text-navy' },
    { label: t(locale, 'admin.overview.active'), value: String(pubs.filter((p) => p.active && !isExpired(p.expiresAt)).length), icon: Check, tone: 'bg-sage/15 text-sage' },
    { label: t(locale, 'admin.overview.expired'), value: String(pubs.filter((p) => isExpired(p.expiresAt)).length), icon: Clock, tone: 'bg-wine/10 text-wine' },
  ];

  const checks: { label: string; ok: boolean; detail: string }[] = [
    { label: 'Data backend', ok: true, detail: store.kind === 'mock' ? 'Local mock data (.data/mock-db.json)' : 'Cloud Firestore' },
    { label: 'Firebase Admin SDK', ok: store.kind === 'mock' || getMissingFirebaseAdminVars().length === 0, detail: store.kind === 'mock' ? 'Not needed in mock mode' : getMissingFirebaseAdminVars().join(', ') || 'Connected' },
    { label: 'Firebase Web login', ok: store.kind === 'mock' || getMissingFirebaseWebVars().length === 0, detail: store.kind === 'mock' ? 'Mock login is active' : getMissingFirebaseWebVars().join(', ') || 'Configured' },
    { label: 'Cloudinary', ok: isCloudinaryConfigured(), detail: isCloudinaryConfigured() ? 'Uploads are signed on the server' : store.kind === 'mock' ? 'Local uploads are active (setup needed for production)' : getMissingCloudinaryVars().join(', ') || 'Missing keys' },
  ];

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Overview</div>
          <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.overview.title')}</h1>
          <p className="mt-2 text-sm text-muted">{t(locale, 'admin.overview.subtitle')}</p>
        </div>
        <Link href="/admin/payments" className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-navy/15 transition hover:-translate-y-0.5">
          {t(locale, 'admin.payments.title')} <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${CARD} relative overflow-hidden bg-navy p-6 text-paper sm:col-span-2`}>
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/15 blur-2xl" />
          <div className="relative text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{t(locale, 'admin.overview.revenue')}</div>
          <div className="relative mt-3 font-display text-[clamp(2.8rem,5vw,4rem)] font-semibold leading-none">{formatIDR(revenue)}</div>
          <p className="relative mt-3 max-w-[46ch] text-[11.5px] leading-5 text-paper/55">{t(locale, 'admin.overview.revenueNote')}</p>
          <div className="relative mt-5 grid grid-cols-2 gap-4 border-t border-paper/10 pt-4">
            <div><div className="text-[10px] uppercase tracking-[0.14em] text-paper/45">{t(locale, 'admin.overview.thisMonth')}</div><div className="mt-1 font-display text-2xl font-medium">{formatIDR(thisMonth)}</div></div>
            <div><div className="text-[10px] uppercase tracking-[0.14em] text-paper/45">{t(locale, 'admin.overview.avgOrder')}</div><div className="mt-1 font-display text-2xl font-medium">{formatIDR(paid.length ? Math.round(revenue / paid.length) : 0)}</div></div>
          </div>
        </div>
        {stats.map((stat, i) => (
          <div key={i} className={`${CARD} p-5`}>
            <div className="flex items-start justify-between gap-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{stat.label}</div>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${stat.tone}`}><stat.icon className="h-4 w-4" /></span>
            </div>
            <div className="mt-3 font-display text-[42px] font-semibold leading-none text-navy">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <section className={`${CARD} p-6 sm:p-7`}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t(locale, 'admin.overview.monthly')}</h2>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">6 {locale === 'id' ? 'bulan' : 'months'}</span>
          </div>
          <div className="mt-8 flex h-52 items-end gap-3 sm:gap-5">
            {months.map((m) => (
              <div key={m.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className="text-[10px] font-bold text-navy/65">{m.total > 0 ? formatIDR(m.total) : ''}</div>
                <div className="w-full max-w-[54px] rounded-t-lg bg-gradient-to-t from-wine to-wine/55 transition-all" style={{ height: `${Math.max(3, (m.total / maxMonth) * 100)}%`, opacity: m.total ? 1 : 0.22 }} />
                <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">{m.label}</div>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-navy/10 pt-4 text-[11px] text-muted">{t(locale, 'admin.overview.revenueNote')}</p>
        </section>

        <section className={`${CARD} p-6 sm:p-7`}>
          <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t(locale, 'admin.overview.setup')}</h2>
          <p className="mt-2 text-[12px] leading-5 text-muted">{t(locale, 'admin.overview.setupBody')}</p>
          <ul className="mt-5 space-y-3">
            {checks.map((c) => (
              <li key={c.label} className="flex items-start gap-3">
                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${c.ok ? 'bg-sage/15 text-sage' : 'bg-gold/25 text-navy'}`}>
                  {c.ok ? <Check className="h-3 w-3" strokeWidth={2.6} /> : <CircleAlert className="h-3 w-3" />}
                </span>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-navy">{c.label}</div>
                  <div className="break-words text-[11px] leading-4 text-muted">{c.detail}</div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-navy/10 pt-5">
            <div className="mb-3 text-[11px] leading-5 text-muted">
              {locale === 'id' ? 'Konten awal menyediakan 7 momen dan 3 paket. Template Menara Senja disiapkan di folder templates/ untuk diunggah melalui menu Templates.' : 'Starter content includes 7 moments and 3 packages. Menara Senja is included in templates/ and can be uploaded from Templates.'}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <InstallSeedButton hasContent={moments.length > 0 && packages.length > 0 && templates.length > 0} />
              <Link href={starterTemplate ? `/admin/templates/${starterTemplate.id}` : '/admin/templates/new'} className="inline-flex items-center gap-2 rounded-full border border-navy/15 px-4 py-3 text-xs font-bold text-navy transition hover:bg-cream">
                {starterTemplate?.latestVersion ? (locale === 'id' ? 'Kelola template' : 'Manage template') : starterTemplate ? (locale === 'id' ? 'Unggah file Menara Senja' : 'Upload Menara Senja file') : (locale === 'id' ? 'Siapkan Menara Senja' : 'Set up Menara Senja')}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <section className={`${CARD} mt-6 p-6 sm:p-7`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t(locale, 'admin.overview.recent')}</h2>
          <Link href="/admin/orders" className="text-xs font-bold text-wine hover:underline">{t(locale, 'common.viewAll')}</Link>
        </div>
        {orders.length === 0 ? (
          <p className="mt-5 rounded-xl bg-cream/70 px-4 py-5 text-sm text-muted">{t(locale, 'admin.overview.noOrders')}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-navy/10 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  <th className="py-3 pr-4">Order ID</th>
                  <th className="py-3 pr-4">{t(locale, 'admin.orders.customer')}</th>
                  <th className="py-3 pr-4">{t(locale, 'admin.orders.template')}</th>
                  <th className="py-3 pr-4">{t(locale, 'checkout.total')}</th>
                  <th className="py-3 pr-4">{t(locale, 'order.status')}</th>
                  <th className="py-3 text-right">{t(locale, 'admin.orders.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="border-b border-navy/6 last:border-0">
                    <td className="py-3.5 pr-4 font-mono text-[11.5px] font-semibold text-navy">{o.orderId}</td>
                    <td className="py-3.5 pr-4"><div className="font-semibold text-navy">{o.customer.name}</div><div className="text-[11px] text-muted">{formatDate(o.createdAt, locale, true)}</div></td>
                    <td className="py-3.5 pr-4 text-[12.5px] text-navy/75">{pick(o.templateName, locale)}</td>
                    <td className="py-3.5 pr-4 font-semibold text-navy">{formatIDR(o.amount)}</td>
                    <td className="py-3.5 pr-4"><span className="rounded-full bg-cream px-2.5 py-1 text-[10px] font-bold text-navy/75">{t(locale, `status.${o.status}` as TranslationKey)}</span></td>
                    <td className="py-3.5 text-right"><Link href={`/admin/orders/${o.id}`} className="text-xs font-bold text-wine hover:underline">{t(locale, 'admin.orders.view')}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
