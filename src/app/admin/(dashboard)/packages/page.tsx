import { PackagesManager } from '@/components/packages-manager';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminPackagesPage() {
  const store = getStore();
  const [packages, locale] = await Promise.all([store.list('packages'), getLocale()]);
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Packages</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.packages.title')}</h1>
      <p className="mt-2 max-w-[72ch] text-sm leading-6 text-muted">{t(locale, 'admin.packages.subtitle')}</p>
      <div className="mt-6">
        <PackagesManager packages={sortByOrder(packages)} />
      </div>
    </div>
  );
}
