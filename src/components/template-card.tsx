'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Play } from 'lucide-react';
import { formatIDR, pick, templatePriceOf } from '@/lib/format';
import type { Package, Template } from '@/lib/types';
import { useI18n } from './providers';

export function TemplateCard({
  template,
  momentSlug,
  momentName,
  minPackage,
  index = 0,
}: {
  template: Template;
  momentSlug: string;
  momentName: { id: string; en: string };
  minPackage: Package | null;
  index?: number;
}) {
  const { locale, t } = useI18n();
  const reduce = useReducedMotion();
  const base = `/moments/${momentSlug}/${template.slug}`;
  const tplPrice = templatePriceOf(template);
  const totalFrom = minPackage ? minPackage.price + tplPrice : 0;
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 0.8, 0.28, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-navy/10 bg-paper shadow-[0_18px_50px_rgba(23,32,51,0.08)]"
    >
      <Link href={base} className="relative block aspect-[4/3] overflow-hidden bg-sand">
        <img
          src={template.coverImage}
          alt={pick(template.name, locale)}
          loading="lazy"
          className="h-full w-full object-cover vintage-photo transition duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/55 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-paper/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-navy shadow-sm">
          {pick(momentName, locale)}
        </span>
        <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] shadow-sm ${tplPrice > 0 ? 'bg-gold text-navy' : 'bg-sage text-paper'}`}>
          {tplPrice > 0 ? `+${formatIDR(tplPrice)}` : t('template.free')}
        </span>
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-navy/75 px-3 py-1.5 text-[11px] font-semibold text-paper backdrop-blur-sm">
          <Play className="h-3 w-3 fill-current" />
          {t('template.demo')}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="font-display text-[30px] font-medium leading-[1.05] tracking-[-0.015em] text-navy">
          {pick(template.name, locale)}
        </h3>
        <p className="mt-3 line-clamp-3 text-[13.5px] leading-6 text-muted">{pick(template.description, locale)}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {template.features.slice(0, 3).map((feature, i) => (
            <li key={i} className="rounded-full border border-navy/10 bg-cream/60 px-2.5 py-1 text-[10.5px] font-semibold text-navy/70">
              {pick(feature, locale)}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{t('common.from')}</div>
            <div className="font-display text-[30px] font-semibold leading-none text-navy">
              {minPackage ? formatIDR(totalFrom) : '—'}
            </div>
            <div className="mt-1 text-[11px] text-muted">
              {minPackage
                ? `${minPackage.durationDays} ${locale === 'id' ? 'hari' : minPackage.durationDays === 1 ? 'day' : 'days'}${tplPrice > 0 ? ` · + ${formatIDR(tplPrice)} ${locale === 'id' ? 'template' : 'template'}` : ` · ${t('template.free')}`}`
                : ''}
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href={`${base}?demo=1`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-navy/15 px-4 py-2.5 text-xs font-bold text-navy transition hover:bg-cream"
            >
              <Play className="h-3.5 w-3.5" />
              {locale === 'id' ? 'Demo' : 'Demo'}
            </Link>
            <Link
              href={`/customize/${template.id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-wine px-4 py-2.5 text-xs font-bold text-paper transition hover:bg-wine-dark"
            >
              {locale === 'id' ? 'Buat' : 'Create'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
