'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Gift,
  HeartHandshake,
  MessageCircle,
  MousePointerClick,
  PenLine,
  Plus,
  Quote,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import { cheapestPackage, pick } from '@/lib/format';
import type { Moment, Package, Settings, Template, TemplatePayload } from '@/lib/types';
import { useI18n } from './providers';
import { TemplateCard } from './template-card';
import { GreetingFrame } from './greeting-frame';
import { Reveal } from './reveal';
import { MomentGlyph } from './moment-glyph';

interface DemoProp {
  html: string;
  payload: TemplatePayload;
  templateId: string;
  templateSlug: string;
  momentSlug: string;
}

export function HomeView({
  moments,
  templates,
  packages,
  settings,
  demo,
}: {
  moments: Moment[];
  templates: Template[];
  packages: Package[];
  settings: Settings;
  demo: DemoProp | null;
}) {
  const { locale, t } = useI18n();
  const reduce = useReducedMotion();
  const minPackage = cheapestPackage(packages);
  const activeMoments = moments.filter((m) => m.active);

  const steps = [
    { icon: Gift, title: t('home.how1Title'), body: t('home.how1Body') },
    { icon: PenLine, title: t('home.how2Title'), body: t('home.how2Body') },
    { icon: MessageCircle, title: t('home.how3Title'), body: t('home.how3Body') },
    { icon: Sparkles, title: t('home.how4Title'), body: t('home.how4Body') },
  ];
  const reasons = [
    { icon: HeartHandshake, title: t('home.why1Title'), body: t('home.why1Body') },
    { icon: MousePointerClick, title: t('home.why2Title'), body: t('home.why2Body') },
    { icon: ShieldCheck, title: t('home.why3Title'), body: t('home.why3Body') },
    { icon: Timer, title: t('home.why4Title'), body: t('home.why4Body') },
  ];
  const faqs = [
    ['home.faq1Q', 'home.faq1A'],
    ['home.faq2Q', 'home.faq2A'],
    ['home.faq3Q', 'home.faq3A'],
    ['home.faq4Q', 'home.faq4A'],
    ['home.faq5Q', 'home.faq5A'],
    ['home.faq6Q', 'home.faq6A'],
  ] as const;

  return (
    <>
      {/* HERO */}
      <section className="paper-grain relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-[360px] w-[360px] rounded-full bg-wine/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:pb-28 lg:pt-20">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 0.8, 0.28, 1] }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-wine/20 bg-paper/70 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-wine">
              <span className="h-1.5 w-1.5 rounded-full bg-wine" />
              {t('home.eyebrow')}
            </div>
            <h1 className="font-display text-[clamp(3.3rem,8.4vw,6.6rem)] font-medium leading-[0.86] tracking-[-0.035em] text-navy">
              <span className="block">{t('home.heroLine1')}</span>
              <span className="block text-wine italic">{t('home.heroLine2')}</span>
              <span className="mt-2 block max-w-[12ch] text-[0.64em] leading-[0.98] tracking-[-0.02em] text-navy/90">
                {t('home.heroLine3')}
              </span>
            </h1>
            <p className="mt-7 max-w-[52ch] text-[15px] leading-7 text-muted sm:text-base sm:leading-8">{t('home.heroBody')}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/moments"
                className="inline-flex items-center gap-2 rounded-full bg-navy px-7 py-4 text-sm font-bold text-paper shadow-xl shadow-navy/20 transition hover:-translate-y-0.5 hover:bg-navy-soft"
              >
                {t('home.heroCta')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#how"
                className="inline-flex items-center gap-2 rounded-full border border-navy/20 bg-paper/60 px-6 py-4 text-sm font-bold text-navy transition hover:bg-paper"
              >
                {t('home.heroSecondary')}
                <ArrowDown className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-3 border-t border-navy/10 pt-6">
              {[t('home.heroStat1'), t('home.heroStat2'), t('home.heroStat3')].map((stat, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-wine" strokeWidth={2.4} />
                  <span className="text-[11.5px] font-semibold leading-4 text-navy/75">{stat}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Collage */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.96, rotate: 1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 0.8, 0.28, 1] }}
            className="relative mx-auto aspect-[4/4.7] w-full max-w-[540px]"
            aria-label={t('home.heroNote')}
          >
            <div className="absolute inset-x-[8%] bottom-[6%] top-[8%] rotate-[2.5deg] rounded-[8px] bg-sand-dark/70 shadow-2xl" />
            <div className="absolute left-[10%] top-[6%] z-10 w-[62%] -rotate-[3deg] bg-[#fffdf8] p-3 pb-12 shadow-[0_26px_50px_rgba(40,25,10,0.28)]">
              <span className="tape absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2" />
              <div className="aspect-[4/4.4] overflow-hidden bg-sand">
                <img src="/images/cake.jpg" alt="" className="h-full w-full object-cover vintage-photo" />
              </div>
              <div className="absolute inset-x-4 bottom-3 font-script text-[22px] leading-none text-navy/80">untuk seseorang yang berarti</div>
            </div>
            <div className="absolute right-[1%] top-[1%] z-20 w-[40%] rotate-[7deg] bg-[#fffdf8] p-2.5 pb-8 shadow-[0_20px_38px_rgba(40,25,10,0.22)]">
              <div className="aspect-square overflow-hidden bg-sand">
                <img src="/images/table.jpg" alt="" className="h-full w-full object-cover vintage-photo" />
              </div>
              <div className="absolute inset-x-3 bottom-2 font-script text-[18px] leading-none text-navy/75">hari yang manis</div>
            </div>
            <div className="absolute bottom-[5%] left-0 z-30 w-[44%] rotate-[4deg] bg-[#fffdf8] p-2.5 pb-9 shadow-[0_20px_38px_rgba(40,25,10,0.24)]">
              <span className="tape absolute -top-2.5 left-6 h-5 w-14 rotate-[-6deg]" />
              <div className="aspect-[4/3.3] overflow-hidden bg-sand">
                <img src="/images/flowers.jpg" alt="" className="h-full w-full object-cover vintage-photo" />
              </div>
              <div className="absolute inset-x-3 bottom-2 font-script text-[18px] leading-none text-wine">dengan sayang</div>
            </div>
            <div className="absolute bottom-[1%] right-0 z-20 w-[46%] -rotate-[6deg] bg-[#fffdf8] p-2.5 pb-10 shadow-[0_22px_40px_rgba(40,25,10,0.25)]">
              <span className="tape absolute -top-2.5 right-7 h-5 w-16 rotate-[5deg]" />
              <div className="aspect-[4/3.1] overflow-hidden bg-sand">
                <img src="/images/friends.jpg" alt="" className="h-full w-full object-cover vintage-photo" />
              </div>
              <div className="absolute inset-x-3 bottom-2 font-script text-[18px] leading-none text-navy/80">orang-orang terdekat</div>
            </div>
            <div className="absolute left-[3%] top-[42%] z-30 grid h-[82px] w-[82px] -rotate-12 place-items-center rounded-full bg-wine font-display text-4xl italic text-paper shadow-xl ring-[6px] ring-wine/15">
              G
            </div>
            <div className="absolute right-[4%] top-[49%] z-40 hidden rounded-2xl border border-navy/10 bg-paper px-4 py-3 shadow-xl sm:block">
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted">{t('home.heroNote')}</div>
              <div className="mt-1 flex items-center gap-2 font-display text-lg italic leading-none text-navy">
                <MousePointerClick className="h-4 w-4 text-wine" /> buka · geser · tiup lilin
              </div>
            </div>
          </motion.div>
        </div>
        <div className="relative border-y border-navy/10 bg-paper/60">
          <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 overflow-hidden px-5 py-4 sm:px-8">
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.22em] text-muted">{t('home.scroll')}</span>
            <div className="no-scrollbar flex flex-1 items-center justify-end gap-2 overflow-x-auto text-[10px] font-bold uppercase tracking-[0.16em] text-navy/55">
              {['scrapbook', 'polaroid', 'paper letter', 'voice note', 'qris', 'private link'].map((x) => (
                <span key={x} className="shrink-0 rounded-full border border-navy/10 px-3 py-1.5">{x}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BRAND INTRO */}
      <section className="paper-grain py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal className="relative">
            <div className="relative mx-auto max-w-[440px]">
              <div className="overflow-hidden rounded-t-[220px] rounded-b-[28px] border-[10px] border-paper bg-sand shadow-2xl shadow-navy/15">
                <img src="/images/table.jpg" alt="" className="aspect-[4/5] w-full object-cover vintage-photo" />
              </div>
              <div className="absolute -bottom-5 -left-3 max-w-[210px] rotate-[-4deg] bg-paper px-5 py-4 shadow-xl sm:-left-8">
                <span className="tape absolute -top-3 left-7 h-5 w-16 -rotate-3" />
                <p className="font-script text-[23px] leading-tight text-navy">Bukan sekadar kartu. Ini cerita.</p>
              </div>
              <div className="absolute -right-2 top-8 hidden h-20 w-20 rotate-12 items-center justify-center rounded-full bg-gold text-navy shadow-lg sm:flex">
                <Sparkles className="h-8 w-8" strokeWidth={1.4} />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('home.introEyebrow')}</div>
            <h2 className="mt-4 max-w-[16ch] font-display text-[clamp(2.5rem,5.2vw,4.4rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">
              {t('home.introTitle')}
            </h2>
            <p className="mt-6 max-w-[58ch] text-[15px] leading-8 text-muted">{pick(settings.launchNote, locale) || t('home.introBody')}</p>
            <blockquote className="mt-8 border-l-2 border-wine/50 pl-6 font-display text-2xl font-medium italic leading-snug text-navy/90 sm:text-[28px]">
              {t('home.introQuote')}
            </blockquote>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-muted">{t('home.introFoot')}</p>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="dark-grain relative scroll-mt-20 overflow-hidden py-20 text-paper sm:py-28">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="max-w-3xl">
            <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">{t('home.howEyebrow')}</div>
            <h2 className="mt-4 font-display text-[clamp(2.5rem,5.5vw,4.6rem)] font-medium leading-[0.95] tracking-[-0.025em]">
              {t('home.howTitle')}
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[26px] border border-paper/10 bg-paper/10 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, i) => (
              <Reveal key={i} delay={i * 0.05} className="relative bg-navy p-7 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold">
                    <step.icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <span className="font-display text-5xl italic text-paper/15">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-[28px] font-medium leading-tight text-paper">{step.title}</h3>
                <p className="mt-3 text-[13.5px] leading-6 text-paper/60">{step.body}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-paper/55">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold" /> {t('footer.payment')}</span>
            <span className="hidden h-1 w-1 rounded-full bg-paper/30 sm:block" />
            <span>{locale === 'id' ? 'Admin memeriksa bukti secara manual sebelum greeting diterbitkan.' : 'An admin checks the proof by hand before a greeting is published.'}</span>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="paper-grain py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('home.featuredEyebrow')}</div>
              <h2 className="mt-4 font-display text-[clamp(2.5rem,5.5vw,4.4rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">
                {t('home.featuredTitle')}
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15px] leading-7 text-muted">{t('home.featuredBody')}</p>
            </div>
            <Link href="/moments" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-wine transition hover:gap-3">
              {t('common.viewAll')} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
          {templates.length > 0 ? (
            <div className="mt-10 grid gap-7 md:grid-cols-2">
              {templates.map((template, i) => {
                const moment = moments.find((m) => m.id === template.momentId);
                return (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    momentSlug={moment?.slug || template.momentId}
                    momentName={moment?.name || { id: template.name.id, en: template.name.en }}
                    minPackage={minPackage}
                    index={i}
                  />
                );
              })}
            </div>
          ) : (
            <p className="mt-10 rounded-2xl border border-navy/10 bg-paper p-8 text-sm text-muted">{t('home.noTemplates')}</p>
          )}
        </div>
      </section>

      {/* OCCASIONS */}
      <section className="border-y border-navy/10 bg-[#efe5d5] py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('home.occasionsEyebrow')}</div>
            <h2 className="mt-4 font-display text-[clamp(2.5rem,5.5vw,4.4rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">
              {t('home.occasionsTitle')}
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-muted">{t('home.occasionsBody')}</p>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {moments.map((moment, i) => {
              const active = moment.active;
              const content = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-full text-paper shadow-sm"
                      style={{ backgroundColor: moment.accent }}
                    >
                      <MomentGlyph name={moment.icon} className="h-5 w-5" />
                    </span>
                    {active ? (
                      <span className="rounded-full bg-paper/90 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-navy">
                        {activeMoments.length === 1 ? (locale === 'id' ? 'Tersedia' : 'Available') : pick(moment.tagline, locale)}
                      </span>
                    ) : (
                      <span className="rounded-full border border-navy/15 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-navy/50">
                        {t('home.soon')}
                      </span>
                    )}
                  </div>
                  <div className="mt-auto">
                    <h3 className={`font-display text-[32px] font-medium leading-none tracking-[-0.015em] ${active ? 'text-paper' : 'text-navy'}`}>
                      {pick(moment.name, locale)}
                    </h3>
                    <p className={`mt-2 text-[12.5px] leading-5 ${active ? 'text-paper/70' : 'text-muted'}`}>
                      {pick(moment.tagline, locale)}
                    </p>
                    {active && (
                      <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
                        {t('home.exploreMoment')} <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                </>
              );
              if (active) {
                return (
                  <motion.div
                    key={moment.id}
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: i * 0.04 }}
                    className={i === 0 ? 'sm:col-span-2 sm:row-span-2' : ''}
                  >
                    <Link
                      href={`/moments/${moment.slug}`}
                      className={`group relative flex h-full min-h-[220px] flex-col overflow-hidden rounded-[24px] p-6 shadow-xl transition hover:-translate-y-1 ${i === 0 ? 'sm:min-h-[460px] sm:p-9' : ''}`}
                      style={{ backgroundColor: moment.accent }}
                    >
                      {i === 0 && (
                        <>
                          <img src={moment.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 vintage-photo transition duration-700 group-hover:scale-105" />
                          <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/35 to-navy/10" />
                        </>
                      )}
                      <div className="relative z-10 flex h-full flex-col">{content}</div>
                    </Link>
                  </motion.div>
                );
              }
              return (
                <article
                  key={moment.id}
                  className="relative flex min-h-[220px] flex-col overflow-hidden rounded-[24px] border border-navy/10 bg-paper/65 p-6"
                  style={{ backgroundImage: `linear-gradient(135deg, ${moment.accent}18, transparent 55%)` }}
                >
                  {content}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SHOWCASE */}
      {demo && (
        <section className="dark-grain relative overflow-hidden py-20 text-paper sm:py-28">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.82fr_1.18fr]">
            <Reveal>
              <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">{t('home.showcaseEyebrow')}</div>
              <h2 className="mt-4 font-display text-[clamp(2.6rem,5.4vw,4.6rem)] font-medium leading-[0.93] tracking-[-0.025em]">
                {t('home.showcaseTitle')}
              </h2>
              <p className="mt-6 max-w-[44ch] text-[15px] leading-8 text-paper/65">{t('home.showcaseBody')}</p>
              <ol className="mt-7 space-y-3 text-sm text-paper/75">
                <li className="flex gap-3"><span className="font-script text-2xl leading-none text-gold">1.</span> {locale === 'id' ? 'Buka ikatan paketnya.' : 'Untie the parcel.'}</li>
                <li className="flex gap-3"><span className="font-script text-2xl leading-none text-gold">2.</span> {locale === 'id' ? 'Geser ketiga foto Polaroid.' : 'Drag all three Polaroids.'}</li>
                <li className="flex gap-3"><span className="font-script text-2xl leading-none text-gold">3.</span> {locale === 'id' ? 'Tahan tombol untuk meniup lilin.' : 'Hold the button to blow out the candles.'}</li>
              </ol>
              <Link
                href={`/customize/${demo.templateId}`}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-navy shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-gold-soft"
              >
                {t('home.showcaseCta')} <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="relative">
              <div className="absolute -inset-4 rounded-[32px] bg-gold/10 blur-xl" />
              <div className="relative">
                <GreetingFrame html={demo.html} payload={demo.payload} title={t('home.showcaseTitle')} />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* WHY */}
      <section id="why" className="paper-grain scroll-mt-20 py-20 sm:py-28">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="max-w-3xl">
            <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('home.whyEyebrow')}</div>
            <h2 className="mt-4 font-display text-[clamp(2.5rem,5.5vw,4.4rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">
              {t('home.whyTitle')}
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div className="grid gap-4 sm:grid-cols-2">
              {reasons.map((reason, i) => (
                <Reveal key={i} delay={i * 0.05} className="rounded-[22px] border border-navy/10 bg-paper p-6 shadow-[0_10px_30px_rgba(23,32,51,0.05)]">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-wine/10 text-wine">
                    <reason.icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-medium leading-tight text-navy">{reason.title}</h3>
                  <p className="mt-2 text-[13px] leading-6 text-muted">{reason.body}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1} className="relative mx-auto w-full max-w-[500px]">
              <div className="relative rotate-[1.5deg] overflow-hidden rounded-[28px] border-[10px] border-paper shadow-2xl shadow-navy/20">
                <img src="/images/flowers.jpg" alt="" className="aspect-[4/4.4] w-full object-cover vintage-photo" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/75 via-transparent to-transparent" />
                <div className="absolute inset-x-6 bottom-6 text-paper">
                  <div className="font-script text-3xl leading-none text-gold">Small moments,</div>
                  <div className="font-display text-4xl font-medium leading-none">meaningful memories.</div>
                </div>
              </div>
              <div className="absolute -left-4 -top-5 grid h-20 w-20 -rotate-12 place-items-center rounded-full bg-wine font-display text-3xl italic text-paper shadow-xl">G</div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-y border-navy/10 bg-[#efe5d5] py-20 sm:py-24">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('home.testimonialsEyebrow')}</div>
            <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">
              {t('home.testimonialsTitle')}
            </h2>
          </Reveal>
          {settings.testimonials.length > 0 ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {settings.testimonials.map((item) => (
                <Reveal key={item.id} className="flex h-full flex-col rounded-[24px] border border-navy/10 bg-paper p-7 shadow-sm">
                  <Quote className="h-6 w-6 text-wine/60" />
                  <p className="mt-4 flex-1 font-display text-[23px] font-medium italic leading-snug text-navy">“{pick(item.quote, locale)}”</p>
                  <div className="mt-6 border-t border-navy/10 pt-4">
                    <div className="text-sm font-bold text-navy">{item.author}</div>
                    <div className="mt-0.5 text-xs text-muted">{pick(item.role, locale)}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div>
                <h3 className="font-display text-3xl font-medium leading-tight text-navy sm:text-[34px]">{t('home.testimonialsEmptyTitle')}</h3>
                <p className="mt-4 max-w-[56ch] text-[14.5px] leading-7 text-muted">{t('home.testimonialsEmptyBody')}</p>
                <p className="mt-6 font-script text-3xl leading-none text-wine">— Tim Gutta Moments</p>
              </div>
              <div className="relative rotate-[-1.5deg] rounded-[4px] bg-paper p-8 shadow-xl sm:p-10">
                <span className="tape absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2" />
                <p className="font-display text-2xl font-medium italic leading-relaxed text-navy sm:text-[27px]">“{pick(settings.launchNote, locale)}”</p>
                <div className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Gutta Moments · {new Date().getFullYear()}</div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="paper-grain scroll-mt-20 py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr]">
          <Reveal>
            <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('home.faqEyebrow')}</div>
            <h2 className="mt-4 font-display text-[clamp(2.5rem,5.2vw,4.2rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">
              {t('home.faqTitle')}
            </h2>
            <p className="mt-5 max-w-[34ch] text-sm leading-7 text-muted">
              {locale === 'id' ? 'Masih ada yang ingin ditanyakan? Admin kami siap membantu lewat WhatsApp.' : 'Still have a question? Our admin is happy to help on WhatsApp.'}
            </p>
            <a
              href="https://wa.me/6283159696918"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-navy/20 px-5 py-3 text-xs font-bold text-navy transition hover:bg-paper"
            >
              <MessageCircle className="h-4 w-4" /> {t('footer.contact')}
            </a>
          </Reveal>
          <Reveal delay={0.08} className="divide-y divide-navy/10 border-y border-navy/10">
            {faqs.map(([q, a], i) => (
              <details key={q} className="group py-1" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-left [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-[23px] font-medium leading-tight text-navy sm:text-[26px]">{t(q)}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-navy/15 text-navy transition group-open:rotate-45 group-open:bg-navy group-open:text-paper">
                    <Plus className="h-4 w-4" />
                  </span>
                </summary>
                <p className="max-w-[64ch] pb-6 pr-10 text-[14px] leading-7 text-muted">{t(a)}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-wine text-paper">
        <img src="/images/celebration.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-r from-wine via-wine/90 to-wine/55" />
        <div className="relative mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-8 px-5 py-20 sm:px-8 sm:py-24 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="font-script text-3xl text-gold">Mulai dari satu momen.</div>
            <h2 className="mt-2 font-display text-[clamp(2.7rem,6vw,5rem)] font-medium leading-[0.92] tracking-[-0.025em]">
              {t('home.finalTitle')}
            </h2>
            <p className="mt-5 max-w-[52ch] text-[15px] leading-7 text-paper/80">{t('home.finalBody')}</p>
          </div>
          <Link
            href="/moments"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-7 py-4 text-sm font-bold text-navy shadow-2xl transition hover:-translate-y-0.5 hover:bg-white"
          >
            {t('home.finalCta')} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
