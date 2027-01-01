'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { pick } from '@/lib/format';
import type { Moment } from '@/lib/types';
import { useI18n } from './providers';
import { MomentGlyph } from './moment-glyph';

export interface MomentWithCount extends Moment {
  templateCount: number;
}

export function MomentsView({ moments }: { moments: MomentWithCount[] }) {
  const { locale, t } = useI18n();
  const reduce = useReducedMotion();
  const active = moments.filter((m) => m.active);
  return (
    <div className="paper-grain min-h-[70vh] pb-24">
      <div className="mx-auto max-w-[1240px] px-5 pb-10 pt-14 sm:px-8 sm:pt-20">
        <div className="max-w-3xl">
          <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('moments.eyebrow')}</div>
          <h1 className="mt-4 font-display text-[clamp(3rem,7vw,5.8rem)] font-medium leading-[0.9] tracking-[-0.03em] text-navy">
            {t('moments.title')}
          </h1>
          <p className="mt-5 max-w-[54ch] text-[15px] leading-7 text-muted">{t('moments.body')}</p>
        </div>

        {active.length === 0 ? (
          <div className="mt-12 rounded-[24px] border border-navy/10 bg-paper p-8 text-sm text-muted">{t('moments.empty')}</div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {active.map((moment, i) => (
              <motion.div
                key={moment.id}
                initial={reduce ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: i * 0.05 }}
                className={i === 0 ? 'md:col-span-2' : ''}
              >
                <Link
                  href={`/moments/${moment.slug}`}
                  className={`group relative flex overflow-hidden rounded-[28px] bg-navy shadow-[0_22px_60px_rgba(23,32,51,0.16)] ${i === 0 ? 'min-h-[430px]' : 'min-h-[330px]'}`}
                >
                  <img
                    src={moment.coverImage}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-70 vintage-photo transition duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-navy/5" />
                  <div className="relative z-10 flex w-full flex-col justify-between p-7 text-paper sm:p-9">
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-12 w-12 place-items-center rounded-full text-paper shadow-lg ring-4 ring-white/10" style={{ backgroundColor: moment.accent }}>
                        <MomentGlyph name={moment.icon} className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-paper/25 bg-navy/30 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-paper backdrop-blur-sm">
                        {t('moments.templates', { count: moment.templateCount })}
                      </span>
                    </div>
                    <div className="mt-16 max-w-2xl">
                      <div className="font-script text-2xl text-gold sm:text-3xl">{pick(moment.tagline, locale)}</div>
                      <h2 className="mt-1 font-display text-[clamp(2.8rem,6vw,4.7rem)] font-medium leading-[0.9] tracking-[-0.025em]">
                        {pick(moment.name, locale)}
                      </h2>
                      <p className="mt-4 max-w-[54ch] text-sm leading-7 text-paper/75">{pick(moment.description, locale)}</p>
                      <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-xs font-bold text-navy transition group-hover:gap-3">
                        {t('moments.explore')} <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
