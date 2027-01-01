'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, RotateCcw } from 'lucide-react';
import type { CustomData, Settings, Template } from '@/lib/types';
import { buildPayload } from '@/lib/greeting';
import { loadDraft } from '@/lib/draft';
import { pick } from '@/lib/format';
import { GreetingFrame } from './greeting-frame';
import { useI18n } from './providers';

export function PersonalPreview({
  template,
  html,
  settings,
  assetsBase,
}: {
  template: Template;
  html: string;
  settings: Settings;
  assetsBase: string;
}) {
  const { locale } = useI18n();
  const [customData, setCustomData] = useState<CustomData | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const draft = loadDraft(template.id);
    setCustomData(draft?.customData || null);
    setLoaded(true);
  }, [template.id]);

  const payload = useMemo(() => {
    if (!customData) return null;
    return buildPayload({
      fields: customData,
      templateFields: template.fields,
      settings,
      locale,
      assetsBase,
      demo: false,
      expiresAt: null,
    });
  }, [customData, template.fields, settings, locale, assetsBase]);

  const copy = locale === 'id' ? {
    loading: 'Menyiapkan preview…', emptyTitle: 'Preview belum tersedia', emptyBody: 'Draft personalisasi tidak ditemukan di sesi ini. Kembali ke form untuk mengisi atau memulihkan data.',
    back: 'Kembali ke personalisasi', edit: 'Edit personalisasi', badge: 'Preview pribadi', kicker: 'Periksa hadiah sebelum membayar',
    description: 'Periksa hasil hadiah sebelum melanjutkan ke pembayaran. Semua isian masih bisa diubah.', continue: 'Lanjut ke checkout',
    status: 'Belum membayar · Belum diterbitkan', change: 'Ubah isi hadiah',
  } : {
    loading: 'Preparing your preview…', emptyTitle: 'Preview unavailable', emptyBody: 'No personalisation draft was found in this session. Return to the form to enter or restore your details.',
    back: 'Back to personalisation', edit: 'Edit personalisation', badge: 'Private preview', kicker: 'Review your gift before payment',
    description: 'Review the finished gift before continuing to payment. You can still change every detail.', continue: 'Continue to checkout',
    status: 'Not paid · Not published', change: 'Edit your gift',
  };

  if (!loaded) {
    return <div className="paper-grain min-h-[70vh] px-5 py-24 text-center text-sm text-muted">{copy.loading}</div>;
  }

  if (!payload) {
    return (
      <div className="paper-grain min-h-[70vh] px-5 py-20">
        <div className="mx-auto max-w-xl rounded-[28px] border border-navy/10 bg-paper p-8 text-center shadow-xl shadow-navy/5">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-wine/10 text-wine"><Lock className="h-6 w-6" /></div>
          <h1 className="mt-5 font-display text-4xl font-medium text-navy">{copy.emptyTitle}</h1>
          <p className="mt-3 text-sm leading-7 text-muted">{copy.emptyBody}</p>
          <Link href={`/customize/${template.id}`} className="mt-7 inline-flex items-center gap-2 rounded-full bg-wine px-6 py-3.5 text-sm font-bold text-paper">
            <ArrowLeft className="h-4 w-4" /> {copy.back}
          </Link>
        </div>
      </div>
    );
  }

  const recipient = payload.recipientName;

  return (
    <div className="dark-grain min-h-screen px-3 pb-10 pt-5 sm:px-6 sm:pt-8">
      <div className="mx-auto max-w-[1040px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-paper">
          <Link href={`/customize/${template.id}`} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-paper/65 transition hover:text-paper">
            <ArrowLeft className="h-4 w-4" /> {copy.edit}
          </Link>
          <span className="rounded-full border border-paper/15 bg-paper/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-paper/65">{copy.badge}</span>
        </div>

        <div className="mb-4 flex flex-col gap-4 rounded-[22px] border border-paper/10 bg-paper/[0.06] p-5 text-paper backdrop-blur-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">{copy.kicker} · {pick(template.name, locale)}</div>
            <h1 className="mt-2 font-display text-3xl font-medium leading-none sm:text-4xl">{locale === 'id' ? `Untuk ${recipient}` : `For ${recipient}`}</h1>
            <p className="mt-2 max-w-[55ch] text-xs leading-5 text-paper/55">{copy.description}</p>
          </div>
          <Link href={`/checkout/${template.id}`} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-extrabold text-navy shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-[#d5b77e]">
            {copy.continue} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <GreetingFrame html={html} payload={payload} title={locale === 'id' ? `Preview untuk ${recipient}` : `Preview for ${recipient}`} className="rounded-[22px]" />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-paper/45">
          <span>{copy.status}</span>
          <Link href={`/customize/${template.id}`} className="inline-flex items-center gap-1.5 font-semibold text-paper/65 hover:text-paper">
            <RotateCcw className="h-3.5 w-3.5" /> {copy.change}
          </Link>
        </div>
      </div>
    </div>
  );
}
