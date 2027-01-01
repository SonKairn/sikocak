'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Clock, Loader2, Pencil, Plus, X } from 'lucide-react';
import type { Package } from '@/lib/types';
import { formatIDR, pick } from '@/lib/format';
import { cleanLines, localizedLines } from '@/lib/validation';
import { savePackage } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';

interface FormState {
  id?: string;
  nameId: string;
  nameEn: string;
  durationDays: string;
  price: string;
  featuresId: string;
  featuresEn: string;
  active: boolean;
  order: number;
}

function emptyForm(order: number): FormState {
  return { nameId: '', nameEn: '', durationDays: '3', price: '6000', featuresId: '', featuresEn: '', active: true, order };
}

function fromPackage(p: Package): FormState {
  return {
    id: p.id,
    nameId: p.name.id,
    nameEn: p.name.en,
    durationDays: String(p.durationDays),
    price: String(p.price),
    featuresId: p.features.map((f) => f.id).join('\n'),
    featuresEn: p.features.map((f) => f.en).join('\n'),
    active: p.active,
    order: p.order,
  };
}

export function PackagesManager({ packages }: { packages: Package[] }) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const durationDays = Number(form.durationDays);
    const price = Number(form.price);
    if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 7) {
      push(locale === 'id' ? 'Masa aktif harus 1–7 hari.' : 'Duration must be 1–7 days.', 'error');
      return;
    }
    if (!Number.isInteger(price) || price < 0 || price > 10000) {
      push(locale === 'id' ? 'Harga maksimal Rp10.000.' : 'The price is at most Rp10.000.', 'error');
      return;
    }
    if (!form.nameId.trim() || !form.nameEn.trim()) {
      push(locale === 'id' ? 'Isi nama paket dalam kedua bahasa.' : 'Fill in the package name in both languages.', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await savePackage({
        id: form.id,
        name: { id: form.nameId.trim(), en: form.nameEn.trim() },
        durationDays,
        price,
        features: localizedLines(form.featuresId, form.featuresEn),
        active: form.active,
        order: form.order,
      });
      if (res.ok) {
        push(res.message || t('common.saved'), 'success');
        setForm(null);
        router.refresh();
      } else push(res.error, 'error');
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex justify-end">
        <button type="button" onClick={() => setForm(emptyForm(packages.length + 1))} className="inline-flex items-center gap-2 rounded-full bg-wine px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:-translate-y-0.5 hover:bg-wine-dark">
          <Plus className="h-4 w-4" /> {t('admin.packages.add')}
        </button>
      </div>

      {form && (
        <form onSubmit={submit} className="mt-5 rounded-[22px] border border-wine/25 bg-paper p-5 shadow-[0_14px_40px_rgba(23,32,51,0.08)] sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[28px] font-medium leading-none text-navy">{form.id ? t('common.edit') : t('admin.packages.add')}</h2>
            <button type="button" onClick={() => setForm(null)} aria-label={t('common.close')} className="grid h-9 w-9 place-items-center rounded-full border border-navy/15 text-navy"><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="pkg-name-id" className="field-label">{t('admin.packages.nameId')}</label><input id="pkg-name-id" className="field-input" value={form.nameId} onChange={(e) => set('nameId', e.target.value)} maxLength={60} /></div>
            <div><label htmlFor="pkg-name-en" className="field-label">{t('admin.packages.nameEn')}</label><input id="pkg-name-en" className="field-input" value={form.nameEn} onChange={(e) => set('nameEn', e.target.value)} maxLength={60} /></div>
            <div><label htmlFor="pkg-days" className="field-label">{t('admin.packages.duration')}</label><input id="pkg-days" type="number" min={1} max={7} className="field-input" value={form.durationDays} onChange={(e) => set('durationDays', e.target.value)} /><p className="mt-1.5 text-[11px] text-muted">1–7</p></div>
            <div><label htmlFor="pkg-price" className="field-label">{t('admin.packages.price')}</label><input id="pkg-price" type="number" min={0} max={10000} step={500} className="field-input" value={form.price} onChange={(e) => set('price', e.target.value)} /><p className="mt-1.5 text-[11px] text-muted">Rp0–Rp10.000 · {t('admin.packages.limitNote')}</p></div>
            <div><label htmlFor="pkg-feat-id" className="field-label">{t('admin.packages.featuresId')}</label><textarea id="pkg-feat-id" className="field-input min-h-[110px] resize-y" value={form.featuresId} onChange={(e) => set('featuresId', e.target.value)} /></div>
            <div><label htmlFor="pkg-feat-en" className="field-label">{t('admin.packages.featuresEn')}</label><textarea id="pkg-feat-en" className="field-input min-h-[110px] resize-y" value={form.featuresEn} onChange={(e) => set('featuresEn', e.target.value)} /></div>
            <label className="flex items-center gap-3 text-sm font-semibold text-navy"><input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} className="h-4 w-4 accent-[#8e4a3b]" /> {t('admin.packages.active')}</label>
            <div><label htmlFor="pkg-order" className="field-label">{t('admin.moments.order')}</label><input id="pkg-order" type="number" min={0} max={999} className="field-input" value={form.order} onChange={(e) => set('order', Number(e.target.value) || 0)} /></div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-xs font-bold text-paper transition hover:bg-navy-soft disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {busy ? t('common.saving') : t('common.save')}</button>
            <button type="button" onClick={() => setForm(null)} className="rounded-full border border-navy/15 px-5 py-3 text-xs font-bold text-navy">{t('common.cancel')}</button>
          </div>
        </form>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[...packages].sort((a, b) => a.order - b.order).map((p) => (
          <article key={p.id} className="flex flex-col rounded-[22px] border border-navy/10 bg-paper p-6 shadow-[0_10px_30px_rgba(23,32,51,0.05)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{p.id}</div>
                <h3 className="mt-1 font-display text-[34px] font-medium leading-none text-navy">{pick(p.name, locale)}</h3>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${p.active ? 'bg-sage/15 text-sage' : 'bg-navy/8 text-muted'}`}>{p.active ? t('common.active') : t('common.inactive')}</span>
            </div>
            <div className="mt-4 flex items-end justify-between border-b border-navy/10 pb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-wine"><Clock className="h-3.5 w-3.5" /> {t('checkout.days', { days: p.durationDays })}</span>
              <span className="font-display text-[34px] font-semibold leading-none text-navy">{formatIDR(p.price)}</span>
            </div>
            <ul className="mt-4 flex-1 space-y-2">
              {p.features.map((f, i) => <li key={i} className="flex gap-2 text-[12.5px] leading-5 text-muted"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" /> {pick(f, locale)}</li>)}
            </ul>
            <button type="button" onClick={() => { setForm(fromPackage(p)); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-navy/15 px-4 py-2.5 text-xs font-bold text-navy transition hover:bg-cream"><Pencil className="h-3.5 w-3.5" /> {t('common.edit')}</button>
          </article>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-muted">{cleanLines('a').length === 1 ? t('admin.packages.limitNote') : ''}</p>
    </div>
  );
}
