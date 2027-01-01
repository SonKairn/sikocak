import Link from 'next/link';
import { Check, FileWarning, Pencil, Plus } from 'lucide-react';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { formatIDR, pick, templatePriceOf } from '@/lib/format';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminTemplatesPage() {
  const store = getStore();
  const [templatesRaw, moments, versions, locale] = await Promise.all([
    store.list('templates'),
    store.list('moments'),
    store.list('templateVersions'),
    getLocale(),
  ]);
  const templates = [...templatesRaw].sort((a, b) => a.order - b.order);
  const versionIds = new Set(versions.map((v) => v.id));

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Templates</div>
          <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.templates.title')}</h1>
          <p className="mt-2 max-w-[72ch] text-sm leading-6 text-muted">{t(locale, 'admin.templates.subtitle')}</p>
        </div>
        <Link href="/admin/templates/new" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-wine px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:-translate-y-0.5 hover:bg-wine-dark">
          <Plus className="h-4 w-4" /> {t(locale, 'admin.templates.add')}
        </Link>
      </div>

      {templates.length === 0 ? (
        <div className="mt-6 rounded-[22px] border border-navy/10 bg-paper p-10 text-center text-sm text-muted">{t(locale, 'admin.templates.empty')}</div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {templates.map((tpl) => {
            const moment = moments.find((m) => m.id === tpl.momentId);
            const hasVersion = Boolean(tpl.latestVersion && versionIds.has(tpl.latestVersion));
            return (
              <article key={tpl.id} className="overflow-hidden rounded-[22px] border border-navy/10 bg-paper shadow-[0_10px_30px_rgba(23,32,51,0.05)]">
                <div className="relative aspect-[16/8] bg-sand">
                  <img src={tpl.coverImage} alt="" className="h-full w-full object-cover vintage-photo" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 flex gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${tpl.active ? 'bg-sage text-white' : 'bg-paper text-navy'}`}>{tpl.active ? t(locale, 'common.active') : t(locale, 'common.inactive')}</span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${templatePriceOf(tpl) > 0 ? 'bg-gold text-navy' : 'bg-paper text-sage'}`}>{templatePriceOf(tpl) > 0 ? `+${formatIDR(templatePriceOf(tpl))}` : t(locale, 'admin.templates.tierFree')}</span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${hasVersion ? 'bg-paper/90 text-sage' : 'bg-gold text-navy'}`}>{hasVersion ? <Check className="h-3 w-3" /> : <FileWarning className="h-3 w-3" />} {hasVersion ? tpl.latestVersion : t(locale, 'admin.templates.noVersion')}</span>
                  </div>
                  <div className="absolute inset-x-5 bottom-4 text-paper">
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{pick(moment?.name, locale) || tpl.momentId}</div>
                    <h2 className="mt-1 font-display text-[32px] font-medium leading-none">{pick(tpl.name, locale)}</h2>
                  </div>
                </div>
                <div className="p-5">
                  <p className="line-clamp-2 text-[12.5px] leading-6 text-muted">{pick(tpl.description, locale)}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-navy/10 pt-4">
                    <span className="text-[11px] text-muted">{tpl.fields.length} {locale === 'id' ? 'field' : 'fields'} · #{tpl.order}</span>
                    <div className="flex gap-2">
                      {hasVersion && (
                        <Link href={`/moments/${moment?.slug || tpl.momentId}/${tpl.slug}`} target="_blank" className="rounded-full border border-navy/15 px-3.5 py-2 text-[11px] font-bold text-navy transition hover:bg-cream">{t(locale, 'admin.templates.liveDemo')}</Link>
                      )}
                      <Link href={`/admin/templates/${tpl.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-[11px] font-bold text-paper transition hover:bg-navy-soft"><Pencil className="h-3.5 w-3.5" /> {t(locale, 'common.edit')}</Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
