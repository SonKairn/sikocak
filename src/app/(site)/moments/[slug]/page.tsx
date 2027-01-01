import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { TemplateCard } from '@/components/template-card';
import { MomentGlyph } from '@/components/moment-glyph';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { cheapestPackage, pick } from '@/lib/format';
import { sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const store = getStore();
  const moment = (await store.list('moments')).find((m) => m.slug === slug);
  return { title: moment ? `${moment.name.id} / ${moment.name.en}` : 'Moment' };
}

export default async function MomentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = getStore();
  const locale = await getLocale();
  const [moments, templates, packages] = await Promise.all([
    store.list('moments'),
    store.list('templates'),
    store.list('packages'),
  ]);
  const moment = moments.find((m) => m.slug === slug && m.active);
  if (!moment) notFound();
  const list = sortByOrder(templates).filter((tpl) => tpl.momentId === moment.id && tpl.active);
  const minPackage = cheapestPackage(packages);
  const hasVersion: Record<string, boolean> = {};
  for (const tpl of list) {
    hasVersion[tpl.id] = Boolean(tpl.latestVersion && (await store.get('templateVersions', tpl.latestVersion)));
  }
  const available = list.filter((tpl) => hasVersion[tpl.id]);

  return (
    <div className="paper-grain pb-24">
      <section className="relative overflow-hidden bg-navy text-paper">
        <img src={moment.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35 vintage-photo" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/45" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-12">
          <Link href="/moments" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-paper/65 transition hover:text-paper">
            <ArrowLeft className="h-4 w-4" /> {t(locale, 'moment.back')}
          </Link>
          <div className="mt-12 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              <span className="grid h-12 w-12 place-items-center rounded-full text-paper ring-4 ring-white/10" style={{ backgroundColor: moment.accent }}>
                <MomentGlyph name={moment.icon} className="h-5 w-5" />
              </span>
              <div className="mt-5 font-script text-3xl text-gold">{pick(moment.tagline, locale)}</div>
              <h1 className="mt-1 font-display text-[clamp(3.3rem,8vw,6.3rem)] font-medium leading-[0.88] tracking-[-0.03em]">
                {pick(moment.name, locale)}
              </h1>
              <p className="mt-5 max-w-[56ch] text-[15px] leading-7 text-paper/70">{pick(moment.description, locale)}</p>
            </div>
            <div className="hidden shrink-0 rotate-[-3deg] rounded-sm bg-paper px-5 py-4 text-navy shadow-2xl sm:block">
              <span className="tape absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2" />
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted">{locale === 'id' ? 'Koleksi' : 'Collection'}</div>
              <div className="font-display text-3xl font-medium leading-none">{available.length} {locale === 'id' ? 'cerita' : available.length === 1 ? 'story' : 'stories'}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 pt-14 sm:px-8 sm:pt-20">
        <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{pick(moment.name, locale)}</div>
        <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none tracking-[-0.025em] text-navy">
          {t(locale, 'moment.templatesTitle')}
        </h2>
        {available.length > 0 ? (
          <div className="mt-9 grid gap-7 md:grid-cols-2">
            {available.map((template, i) => (
              <TemplateCard
                key={template.id}
                template={template}
                momentSlug={moment.slug}
                momentName={moment.name}
                minPackage={minPackage}
                index={i}
              />
            ))}
          </div>
        ) : (
          <div className="mt-9 rounded-[24px] border border-navy/10 bg-paper p-8 text-sm leading-7 text-muted">{t(locale, 'moment.noTemplates')}</div>
        )}
      </section>
    </div>
  );
}
