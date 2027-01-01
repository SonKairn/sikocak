import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Check, Clock, Play, ShieldCheck } from 'lucide-react';
import { GreetingFrame } from '@/components/greeting-frame';
import { getLocale } from '@/lib/locale-server';
import { getRequestOrigin } from '@/lib/request-origin';
import { t } from '@/lib/i18n';
import { buildPayload, demoCustomData } from '@/lib/greeting';
import { formatIDR, pick, templatePriceOf } from '@/lib/format';
import { getSettings, sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string; templateSlug: string }> }): Promise<Metadata> {
  const { templateSlug } = await params;
  const store = getStore();
  const template = (await store.list('templates')).find((tpl) => tpl.slug === templateSlug);
  return { title: template ? `${template.name.id} / ${template.name.en}` : 'Template' };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string; templateSlug: string }>;
}) {
  const { slug, templateSlug } = await params;
  const store = getStore();
  const [locale, origin, moments, templates, packages, settings] = await Promise.all([
    getLocale(),
    getRequestOrigin(),
    store.list('moments'),
    store.list('templates'),
    store.list('packages'),
    getSettings(store),
  ]);
  const moment = moments.find((m) => m.slug === slug && m.active);
  const template = templates.find((tpl) => tpl.slug === templateSlug && tpl.active && tpl.momentId === moment?.id);
  if (!moment || !template || !template.latestVersion) notFound();
  const version = await store.get('templateVersions', template.latestVersion);
  if (!version) notFound();
  const activePackages = sortByOrder(packages).filter((p) => p.active);
  const tplPrice = templatePriceOf(template);
  const minPackagePrice = activePackages.length ? Math.min(...activePackages.map((p) => p.price)) : 0;
  const payload = buildPayload({
    fields: demoCustomData(template.fields),
    templateFields: template.fields,
    settings,
    locale,
    assetsBase: origin,
    demo: true,
    expiresAt: null,
  });

  return (
    <div className="paper-grain pb-24">
      <div className="mx-auto max-w-[1240px] px-5 pt-8 sm:px-8">
        <Link
          href={`/moments/${moment.slug}`}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-muted transition hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" /> {pick(moment.name, locale)}
        </Link>
      </div>

      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 pt-8 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-wine/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-wine">
              <Play className="h-3 w-3 fill-current" /> {t(locale, 'template.demoTitle')}
            </span>
            <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] ${tplPrice > 0 ? 'bg-gold/25 text-navy' : 'bg-sage/15 text-sage'}`}>
              {tplPrice > 0 ? `+${formatIDR(tplPrice)}` : t(locale, 'template.free')}
            </span>
            <span className="text-[11px] text-muted">{t(locale, 'template.previewNote')}</span>
          </div>
          <GreetingFrame html={version.html} payload={payload} title={pick(template.name, locale)} />
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">{pick(moment.name, locale)}</div>
          <h1 className="mt-3 font-display text-[clamp(2.8rem,5.2vw,4.3rem)] font-medium leading-[0.9] tracking-[-0.025em] text-navy">
            {pick(template.name, locale)}
          </h1>
          <p className="mt-5 text-[15px] leading-7 text-muted">{pick(template.description, locale)}</p>

          <div className="mt-7 rounded-[24px] border border-navy/10 bg-paper p-6 shadow-[0_14px_40px_rgba(23,32,51,0.07)]">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{t(locale, 'common.from')}</div>
                <div className="font-display text-[42px] font-semibold leading-none text-navy">
                  {activePackages.length ? formatIDR(minPackagePrice + tplPrice) : '—'}
                </div>
              </div>
              <span className="rounded-full bg-cream px-3.5 py-2 text-[11px] font-bold text-navy/70">
                {t(locale, 'checkout.days', { days: activePackages[0]?.durationDays ?? 1 })}
              </span>
            </div>
            <div className="mt-4 flex justify-between gap-4 border-t border-navy/10 pt-3 text-sm">
              <span className="text-muted">{t(locale, 'template.priceLine')}</span>
              <span className="font-bold text-navy">{tplPrice > 0 ? formatIDR(tplPrice) : t(locale, 'template.free')}</span>
            </div>
            <p className="mt-3 text-xs leading-5 text-muted">{t(locale, 'template.pricingNote')}</p>
            <Link
              href={`/customize/${template.id}`}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-wine px-6 py-4 text-sm font-bold text-paper shadow-xl shadow-wine/20 transition hover:-translate-y-0.5 hover:bg-wine-dark"
            >
              {t(locale, 'template.buy')} <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-sage" /> {locale === 'id' ? 'Link pribadi' : 'Private link'}</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-sage" /> {locale === 'id' ? 'Aktif sesuai paket' : 'Active per package'}</span>
            </div>
          </div>

          <div className="mt-7">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted">{t(locale, 'template.features')}</h2>
            <ul className="mt-4 space-y-3">
              {template.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm leading-6 text-navy/85">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage/15 text-sage">
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                  {pick(feature, locale)}
                </li>
              ))}
            </ul>
          </div>

          {activePackages.length > 0 && (
            <div className="mt-7">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted">{t(locale, 'checkout.package')}</h2>
              <div className="mt-4 space-y-2">
                {activePackages.map((pkg) => (
                  <div key={pkg.id} className="flex items-center justify-between rounded-xl border border-navy/10 bg-paper/70 px-4 py-3">
                    <span className="text-sm font-bold text-navy">{pick(pkg.name, locale)}</span>
                    <span className="text-xs text-muted">{t(locale, 'checkout.days', { days: pkg.durationDays })} · <b className="text-navy">{formatIDR(pkg.price)}</b></span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
