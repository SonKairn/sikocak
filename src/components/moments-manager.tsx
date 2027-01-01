'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2, Pencil, Plus, X } from 'lucide-react';
import type { Moment } from '@/lib/types';
import { pick } from '@/lib/format';
import { saveMoment } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';
import { UploadButton } from './upload-button';
import { MomentGlyph } from './moment-glyph';

interface FormState {
  id?: string;
  slug: string;
  nameId: string;
  nameEn: string;
  taglineId: string;
  taglineEn: string;
  descId: string;
  descEn: string;
  coverImage: string;
  accent: string;
  icon: string;
  active: boolean;
  order: number;
}

const ICONS = ['cake', 'heart', 'graduation', 'rings', 'users', 'flower', 'sparkles'];

function emptyForm(order: number): FormState {
  return { slug: '', nameId: '', nameEn: '', taglineId: '', taglineEn: '', descId: '', descEn: '', coverImage: '/images/gift.jpg', accent: '#8e4a3b', icon: 'sparkles', active: false, order };
}

function fromMoment(m: Moment): FormState {
  return {
    id: m.id,
    slug: m.slug,
    nameId: m.name.id,
    nameEn: m.name.en,
    taglineId: m.tagline.id,
    taglineEn: m.tagline.en,
    descId: m.description.id,
    descEn: m.description.en,
    coverImage: m.coverImage,
    accent: m.accent,
    icon: m.icon,
    active: m.active,
    order: m.order,
  };
}

export function MomentsManager({ moments, counts }: { moments: Moment[]; counts: Record<string, number> }) {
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
    if (!form.slug.trim() || !form.nameId.trim() || !form.nameEn.trim()) {
      push(locale === 'id' ? 'Isi slug dan nama dalam kedua bahasa.' : 'Fill in the slug and the name in both languages.', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await saveMoment({
        id: form.id,
        slug: form.slug.trim().toLowerCase(),
        name: { id: form.nameId.trim(), en: form.nameEn.trim() },
        tagline: { id: form.taglineId.trim(), en: form.taglineEn.trim() },
        description: { id: form.descId.trim(), en: form.descEn.trim() },
        coverImage: form.coverImage.trim(),
        accent: form.accent,
        icon: form.icon,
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
        <button type="button" onClick={() => setForm(emptyForm(moments.length + 1))} className="inline-flex items-center gap-2 rounded-full bg-wine px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:-translate-y-0.5 hover:bg-wine-dark">
          <Plus className="h-4 w-4" /> {t('admin.moments.add')}
        </button>
      </div>

      {form && (
        <form onSubmit={submit} className="mt-5 rounded-[22px] border border-wine/25 bg-paper p-5 shadow-[0_14px_40px_rgba(23,32,51,0.08)] sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[28px] font-medium leading-none text-navy">{form.id ? t('common.edit') : t('admin.moments.add')}</h2>
            <button type="button" onClick={() => setForm(null)} aria-label={t('common.close')} className="grid h-9 w-9 place-items-center rounded-full border border-navy/15 text-navy"><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="mo-slug" className="field-label">{t('admin.moments.slug')}</label><input id="mo-slug" className="field-input" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="birthday" maxLength={60} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label htmlFor="mo-accent" className="field-label">{t('admin.moments.accent')}</label><div className="flex items-center gap-2"><input id="mo-accent" type="color" value={form.accent} onChange={(e) => set('accent', e.target.value)} className="h-11 w-12 cursor-pointer rounded-lg border border-navy/15 bg-paper p-1" /><input aria-label={t('admin.moments.accent')} className="field-input font-mono text-xs" value={form.accent} onChange={(e) => set('accent', e.target.value)} maxLength={7} /></div></div>
              <div><label htmlFor="mo-icon" className="field-label">{t('admin.moments.icon')}</label><select id="mo-icon" className="field-input" value={form.icon} onChange={(e) => set('icon', e.target.value)}>{ICONS.map((i) => <option key={i} value={i}>{i}</option>)}</select></div>
            </div>
            <div><label htmlFor="mo-name-id" className="field-label">{t('admin.moments.nameId')}</label><input id="mo-name-id" className="field-input" value={form.nameId} onChange={(e) => set('nameId', e.target.value)} maxLength={80} /></div>
            <div><label htmlFor="mo-name-en" className="field-label">{t('admin.moments.nameEn')}</label><input id="mo-name-en" className="field-input" value={form.nameEn} onChange={(e) => set('nameEn', e.target.value)} maxLength={80} /></div>
            <div><label htmlFor="mo-tag-id" className="field-label">{t('admin.moments.taglineId')}</label><input id="mo-tag-id" className="field-input" value={form.taglineId} onChange={(e) => set('taglineId', e.target.value)} maxLength={120} /></div>
            <div><label htmlFor="mo-tag-en" className="field-label">{t('admin.moments.taglineEn')}</label><input id="mo-tag-en" className="field-input" value={form.taglineEn} onChange={(e) => set('taglineEn', e.target.value)} maxLength={120} /></div>
            <div><label htmlFor="mo-desc-id" className="field-label">{t('admin.moments.descId')}</label><textarea id="mo-desc-id" className="field-input min-h-[100px] resize-y" value={form.descId} onChange={(e) => set('descId', e.target.value)} maxLength={600} /></div>
            <div><label htmlFor="mo-desc-en" className="field-label">{t('admin.moments.descEn')}</label><textarea id="mo-desc-en" className="field-input min-h-[100px] resize-y" value={form.descEn} onChange={(e) => set('descEn', e.target.value)} maxLength={600} /></div>
            <div className="sm:col-span-2">
              <label htmlFor="mo-cover" className="field-label">{t('admin.moments.cover')}</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input id="mo-cover" className="field-input flex-1" value={form.coverImage} onChange={(e) => set('coverImage', e.target.value)} placeholder="https://... atau /images/..." />
                <UploadButton purpose="cover" onUploaded={(url) => set('coverImage', url)} label={locale === 'id' ? 'Unggah sampul' : 'Upload cover'} />
              </div>
              <p className="mt-2 text-[11px] text-muted">{locale === 'id' ? 'JPG, PNG, atau WebP maksimal 5 MB. URL publik dari unggahan langsung diisi otomatis.' : 'JPG, PNG, or WebP up to 5 MB. The public URL from an upload is filled in automatically.'}</p>
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold text-navy"><input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} className="h-4 w-4 accent-[#8e4a3b]" /> {t('admin.moments.active')}</label>
            <div><label htmlFor="mo-order" className="field-label">{t('admin.moments.order')}</label><input id="mo-order" type="number" min={0} max={999} className="field-input" value={form.order} onChange={(e) => set('order', Number(e.target.value) || 0)} /></div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-xs font-bold text-paper transition hover:bg-navy-soft disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {busy ? t('common.saving') : t('common.save')}</button>
            <button type="button" onClick={() => setForm(null)} className="rounded-full border border-navy/15 px-5 py-3 text-xs font-bold text-navy">{t('common.cancel')}</button>
          </div>
        </form>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {[...moments].sort((a, b) => a.order - b.order).map((m) => (
          <article key={m.id} className="flex items-start gap-4 rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)]">
            <div className="relative hidden h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand sm:block">
              <img src={m.coverImage} alt="" className="h-full w-full object-cover vintage-photo" />
              <span className="absolute inset-0 bg-gradient-to-t from-navy/40 to-transparent" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full text-paper" style={{ backgroundColor: m.accent }}><MomentGlyph name={m.icon} className="h-4 w-4" /></span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${m.active ? 'bg-sage/15 text-sage' : 'bg-navy/8 text-muted'}`}>{m.active ? t('common.active') : t('common.inactive')}</span>
              </div>
              <h3 className="mt-2 font-display text-[28px] font-medium leading-none text-navy">{pick(m.name, locale)}</h3>
              <p className="mt-1 text-[11.5px] text-muted">/{m.slug} · {t('admin.moments.templateCount', { count: counts[m.id] || 0 })} · #{m.order}</p>
              <p className="mt-2 line-clamp-2 text-[12px] leading-5 text-muted">{pick(m.tagline, locale)}</p>
              <button type="button" onClick={() => { setForm(fromMoment(m)); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="mt-3 inline-flex items-center gap-2 rounded-full border border-navy/15 px-4 py-2 text-[11px] font-bold text-navy transition hover:bg-cream"><Pencil className="h-3.5 w-3.5" /> {t('common.edit')}</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
