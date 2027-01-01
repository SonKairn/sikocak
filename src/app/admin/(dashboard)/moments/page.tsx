import { MomentsManager } from '@/components/moments-manager';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminMomentsPage() {
  const store = getStore();
  const [moments, templates, locale] = await Promise.all([store.list('moments'), store.list('templates'), getLocale()]);
  const counts: Record<string, number> = {};
  for (const tpl of templates) counts[tpl.momentId] = (counts[tpl.momentId] || 0) + 1;
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Moments</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.moments.title')}</h1>
      <p className="mt-2 max-w-[72ch] text-sm leading-6 text-muted">{t(locale, 'admin.moments.subtitle')}</p>
      <div className="mt-6">
        <MomentsManager moments={sortByOrder(moments)} counts={counts} />
      </div>
    </div>
  );
}
