'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, ImageOff, Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import type { CustomData, Package, Settings, Template } from '@/lib/types';
import { displayWhatsapp, formatIDR, isValidIndonesianWhatsapp, pick, templatePriceOf } from '@/lib/format';
import { clearDraft, loadDraft } from '@/lib/draft';
import { useI18n, useToast } from './providers';

export function CheckoutFlow({
  template,
  momentSlug,
  packages,
  settings,
}: {
  template: Template;
  momentSlug: string;
  packages: Package[];
  settings: Settings;
}) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [customData, setCustomData] = useState<CustomData | null>(null);
  const [packageId, setPackageId] = useState(packages[0]?.id || '');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const draft = loadDraft(template.id);
    setCustomData(draft?.customData || null);
    setLoaded(true);
  }, [template.id]);

  const selected = packages.find((p) => p.id === packageId) || packages[0] || null;
  const tplPrice = templatePriceOf(template);
  const total = selected ? selected.price + tplPrice : 0;
  const recipient = customData && typeof customData.recipientName === 'string' ? customData.recipientName : '';
  const sender = customData && typeof customData.senderName === 'string' ? customData.senderName : '';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!customData) return;
    if (name.trim().length < 2 || !isValidIndonesianWhatsapp(whatsapp)) {
      setFormError(t('checkout.invalidContact'));
      push(t('checkout.invalidContact'), 'error');
      return;
    }
    if (!selected) {
      setFormError(t('common.error'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: template.id,
          packageId: selected.id,
          customer: { name: name.trim(), whatsapp: whatsapp.trim(), email: email.trim() },
          customData,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; accessKey?: string; error?: string };
      if (!res.ok || !body.ok || !body.accessKey) {
        const code = body.error || 'SERVER_ERROR';
        let message = t('common.error');
        if (code === 'INVALID_WHATSAPP') message = t('checkout.invalidContact');
        else if (code === 'SETUP_REQUIRED') message = locale === 'id' ? 'Layanan pembayaran belum siap. Hubungi admin.' : 'The order service is not ready yet. Contact the admin.';
        else if (code.startsWith('FIELD_')) message = t('customize.missing');
        else if (code === 'TEMPLATE_UNAVAILABLE' || code === 'PACKAGE_UNAVAILABLE') message = locale === 'id' ? 'Template atau paket ini sudah tidak tersedia. Muat ulang halaman.' : 'This template or package is no longer available. Reload the page.';
        setFormError(message);
        push(message, 'error');
        return;
      }
      clearDraft(template.id);
      router.push(`/order/${body.accessKey}`);
    } catch {
      setFormError(t('common.error'));
      push(t('common.error'), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (!loaded) {
    return <div className="mx-auto max-w-[1240px] px-5 py-24 text-sm text-muted sm:px-8">{t('common.loading')}</div>;
  }

  if (!customData) {
    return (
      <div className="paper-grain min-h-[70vh] py-20">
        <div className="mx-auto max-w-xl px-5 text-center sm:px-8">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-wine/10 text-wine"><Lock className="h-6 w-6" /></div>
          <h1 className="mt-5 font-display text-4xl font-medium leading-tight text-navy">{t('checkout.emptyTitle')}</h1>
          <p className="mt-3 text-sm leading-7 text-muted">{t('checkout.emptyBody')}</p>
          <Link href={`/customize/${template.id}`} className="mt-7 inline-flex items-center gap-2 rounded-full bg-wine px-6 py-3.5 text-sm font-bold text-paper">
            {t('customize.eyebrow')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="paper-grain pb-24">
      <div className="mx-auto max-w-[1240px] px-5 pt-8 sm:px-8">
        <Link href={`/customize/${template.id}`} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-muted transition hover:text-navy">
          <ArrowLeft className="h-4 w-4" /> {t('customize.eyebrow')}
        </Link>
      </div>
      <div className="mx-auto max-w-[1240px] px-5 pt-8 sm:px-8">
        <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('checkout.eyebrow')}</div>
        <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.8rem,6vw,4.7rem)] font-medium leading-[0.9] tracking-[-0.025em] text-navy">
          {t('checkout.title')}
        </h1>
        <p className="mt-5 max-w-[58ch] text-[15px] leading-7 text-muted">{t('checkout.body')}</p>
      </div>

      <form onSubmit={submit} noValidate className="mx-auto mt-9 grid max-w-[1240px] gap-8 px-5 sm:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
        <div className="space-y-6">
          <section className="rounded-[24px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-7">
            <h2 className="font-display text-[30px] font-medium leading-none text-navy">{t('checkout.package')}</h2>
            <p className="mt-2 text-xs leading-5 text-muted">{t('template.pricingNote')}</p>
            <div className="mt-5 space-y-3">
              {packages.map((pkg) => {
                const active = pkg.id === packageId;
                return (
                  <button
                    type="button"
                    key={pkg.id}
                    onClick={() => setPackageId(pkg.id)}
                    aria-pressed={active}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition ${
                      active ? 'border-wine bg-wine/[0.06] shadow-sm' : 'border-navy/10 bg-cream/35 hover:bg-cream/70'
                    }`}
                  >
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${active ? 'border-wine bg-wine text-paper' : 'border-navy/25 bg-paper'}`}>
                      {active && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-[25px] font-medium leading-none text-navy">{pick(pkg.name, locale)}</span>
                        <span className="font-display text-[25px] font-semibold leading-none text-navy">{formatIDR(pkg.price)}</span>
                      </span>
                      <span className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-wine">
                        <Clock className="h-3.5 w-3.5" /> {t('checkout.days', { days: pkg.durationDays })}
                      </span>
                      <span className="mt-2 block text-[12px] leading-5 text-muted">{pkg.features.map((f) => pick(f, locale)).join(' · ')}</span>
                    </span>
                  </button>
                );
              })}
              {packages.length === 0 && <p className="text-sm text-muted">{t('common.error')}</p>}
            </div>
          </section>

          <section className="rounded-[24px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-7">
            <h2 className="font-display text-[30px] font-medium leading-none text-navy">{t('checkout.contact')}</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-name" className="field-label">{t('checkout.name')} <span className="text-wine">*</span></label>
                <input id="customer-name" className="field-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} placeholder={locale === 'id' ? 'Contoh: Raka Pratama' : 'e.g. Raka Pratama'} />
              </div>
              <div>
                <label htmlFor="customer-wa" className="field-label">{t('checkout.whatsapp')} <span className="text-wine">*</span></label>
                <input id="customer-wa" className="field-input" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="tel" autoComplete="tel" maxLength={20} placeholder="0812xxxxxxx" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="customer-email" className="field-label">{t('checkout.email')}</label>
                <input id="customer-email" type="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={120} placeholder="nama@email.com" />
                <p className="mt-2 text-[11px] leading-5 text-muted">{t('checkout.whatsappHelp')}</p>
              </div>
            </div>
          </section>

          <section className="rounded-[24px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-7">
            <h2 className="font-display text-[30px] font-medium leading-none text-navy">{t('order.payment')}</h2>
            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="grid h-44 w-44 shrink-0 place-items-center overflow-hidden rounded-2xl border border-navy/10 bg-cream">
                {settings.qrisImageUrl ? (
                  <img src={settings.qrisImageUrl} alt="QRIS" className="h-full w-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center gap-2 px-4 text-center text-[11px] text-muted">
                    <ImageOff className="h-6 w-6" />
                    {t('order.qrisMissing')}
                  </div>
                )}
              </div>
              <div className="text-[13px] leading-6 text-muted">
                <p>{t('order.paymentBody')}</p>
                <ol className="mt-3 space-y-1.5 text-[12px]">
                  <li>1. {t('order.step1')}</li>
                  <li>2. {t('order.step2')}</li>
                  <li>3. {t('order.step3')}</li>
                </ol>
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-[11px] font-bold text-navy">
                  <MessageCircle className="h-3.5 w-3.5 text-wine" /> WhatsApp admin: {displayWhatsapp(settings.adminWhatsapp)}
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-[26px] border border-navy/10 bg-paper shadow-[0_18px_50px_rgba(23,32,51,0.09)]">
            <div className="relative aspect-[16/9] bg-sand">
              <img src={template.coverImage} alt="" className="h-full w-full object-cover vintage-photo" />
              <span className="tape absolute right-6 top-4 h-5 w-16 rotate-3" />
            </div>
            <div className="p-6">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-wine">{t('checkout.summary')}</div>
              <h2 className="mt-2 font-display text-[31px] font-medium leading-none text-navy">{pick(template.name, locale)}</h2>
              <dl className="mt-5 space-y-3 border-t border-navy/10 pt-5 text-sm">
                {recipient && (
                  <div className="flex justify-between gap-4"><dt className="text-muted">{locale === 'id' ? 'Untuk' : 'For'}</dt><dd className="font-bold text-navy">{recipient}</dd></div>
                )}
                {sender && (
                  <div className="flex justify-between gap-4"><dt className="text-muted">{locale === 'id' ? 'Dari' : 'From'}</dt><dd className="font-bold text-navy">{sender}</dd></div>
                )}
                <div className="flex justify-between gap-4"><dt className="text-muted">{t('admin.orders.package')}</dt><dd className="font-bold text-navy">{selected ? pick(selected.name, locale) : '—'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">{t('checkout.duration')}</dt><dd className="font-bold text-navy">{selected ? t('checkout.days', { days: selected.durationDays }) : '—'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">{t('template.priceLine')}</dt><dd className="font-bold text-navy">{tplPrice > 0 ? formatIDR(tplPrice) : t('template.free')}</dd></div>
              </dl>
              <div className="mt-5 flex items-end justify-between border-t border-navy/10 pt-5">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{t('checkout.total')}</span>
                <span className="font-display text-[40px] font-semibold leading-none text-navy">{selected ? formatIDR(total) : '—'}</span>
              </div>
              {formError && <p className="mt-4 rounded-xl bg-wine/10 px-4 py-3 text-xs font-semibold leading-5 text-wine" role="alert">{formError}</p>}
              <button
                type="submit"
                disabled={submitting || !selected}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-wine px-6 py-4 text-sm font-bold text-paper shadow-xl shadow-wine/20 transition hover:-translate-y-0.5 hover:bg-wine-dark disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {submitting ? t('checkout.creating') : t('checkout.create')} {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
              <p className="mt-3 text-center text-[11px] leading-5 text-muted">{t('checkout.qrisLater')}</p>
              <div className="mt-4 flex items-center justify-center gap-4 text-[10px] font-semibold text-muted">
                <span className="inline-flex items-center gap-1.5"><Lock className="h-3 w-3" /> {locale === 'id' ? 'Halaman pesanan pribadi' : 'Private order page'}</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> {locale === 'id' ? 'Verifikasi manual' : 'Manual check'}</span>
              </div>
            </div>
          </div>
          <Link href={`/moments/${momentSlug}/${template.slug}`} className="mt-4 block text-center text-[11px] font-semibold text-muted underline underline-offset-4 hover:text-navy">
            {locale === 'id' ? 'Lihat demo lagi sebelum membuat pesanan' : 'View the demo again before ordering'}
          </Link>
        </aside>
      </form>
    </div>
  );
}
