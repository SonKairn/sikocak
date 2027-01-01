'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2, Music2, Plus, Quote, Save, Trash2 } from 'lucide-react';
import type { Settings } from '@/lib/types';
import { displayWhatsapp, pick } from '@/lib/format';
import { addTestimonialAction, deleteTestimonialAction, saveSettingsAction } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';

interface MusicDraft {
  id: string;
  nameId: string;
  nameEn: string;
  url: string;
  license: string;
}

export function SettingsManager({ settings }: { settings: Settings }) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [whatsapp, setWhatsapp] = useState(displayWhatsapp(settings.adminWhatsapp));
  const [qris, setQris] = useState(settings.qrisImageUrl);
  const [noteId, setNoteId] = useState(settings.launchNote.id);
  const [noteEn, setNoteEn] = useState(settings.launchNote.en);
  const [music, setMusic] = useState<MusicDraft[]>(
    settings.musicOptions.map((m) => ({ id: m.id, nameId: m.name.id, nameEn: m.name.en, url: m.url, license: m.license })),
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [quoteId, setQuoteId] = useState('');
  const [quoteEn, setQuoteEn] = useState('');
  const [author, setAuthor] = useState('');
  const [roleId, setRoleId] = useState('');
  const [roleEn, setRoleEn] = useState('');

  function setMusicRow(index: number, patch: Partial<MusicDraft>) {
    setMusic((list) => list.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy('save');
    try {
      const res = await saveSettingsAction({
        adminWhatsapp: whatsapp,
        qrisImageUrl: qris,
        launchNoteId: noteId,
        launchNoteEn: noteEn,
        musicOptions: music.map((m) => ({ ...m, id: m.id || `music-${Date.now()}` })),
      });
      if (res.ok) {
        push(res.message || t('common.saved'), 'success');
        router.refresh();
      } else push(res.error, 'error');
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    setBusy('testimonial');
    try {
      const res = await addTestimonialAction({ quoteId, quoteEn, author, roleId, roleEn });
      if (res.ok) {
        push(res.message || t('common.saved'), 'success');
        setQuoteId('');
        setQuoteEn('');
        setAuthor('');
        setRoleId('');
        setRoleEn('');
        router.refresh();
      } else push(res.error, 'error');
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function removeTestimonial(id: string) {
    if (!window.confirm(t('admin.media.confirmDelete'))) return;
    setBusy(id);
    try {
      const res = await deleteTestimonialAction(id);
      if (res.ok) {
        push(res.message || t('common.saved'), 'success');
        router.refresh();
      } else push(res.error, 'error');
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-7">
        <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t('admin.settings.payment')}</h2>
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_220px]">
          <div className="space-y-5">
            <div>
              <label htmlFor="set-qris" className="field-label">{t('admin.settings.qrisUrl')}</label>
              <input id="set-qris" className="field-input" value={qris} onChange={(e) => setQris(e.target.value)} placeholder="https://files.catbox.moe/xxxxx.png" />
              <p className="mt-2 text-[11px] leading-5 text-muted">{t('admin.settings.qrisHelp')}</p>
            </div>
            <div>
              <label htmlFor="set-wa" className="field-label">{t('admin.settings.whatsapp')}</label>
              <input id="set-wa" className="field-input sm:max-w-[300px]" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="tel" placeholder="083159696918" />
              <p className="mt-2 text-[11px] leading-5 text-muted">{t('admin.settings.whatsappHelp')}</p>
              <p className="mt-1.5 text-[11px] font-semibold text-wine">{locale === 'id' ? 'Tersimpan sebagai: ' : 'Saved as: '}{displayWhatsapp(whatsapp)}</p>
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{locale === 'id' ? 'Pratinjau QRIS' : 'QRIS preview'}</div>
            <div className="mt-2 grid h-[200px] w-[200px] place-items-center overflow-hidden rounded-2xl border border-navy/10 bg-cream">
              {qris ? (
                <img src={qris} alt="QRIS" className="h-full w-full object-contain" />
              ) : (
                <span className="px-5 text-center text-[11.5px] leading-5 text-muted">{locale === 'id' ? 'Belum ada gambar QRIS.' : 'No QRIS image yet.'}</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-7 border-t border-navy/10 pt-6">
          <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t('admin.settings.launchNoteId').replace(' (Indonesia)', '')}</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div><label htmlFor="set-note-id" className="field-label">{t('admin.settings.launchNoteId')}</label><textarea id="set-note-id" className="field-input min-h-[120px] resize-y" value={noteId} onChange={(e) => setNoteId(e.target.value)} maxLength={1500} /></div>
            <div><label htmlFor="set-note-en" className="field-label">{t('admin.settings.launchNoteEn')}</label><textarea id="set-note-en" className="field-input min-h-[120px] resize-y" value={noteEn} onChange={(e) => setNoteEn(e.target.value)} maxLength={1500} /></div>
          </div>
        </div>

        <div className="mt-7 border-t border-navy/10 pt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-display text-[28px] font-medium leading-none text-navy"><Music2 className="h-5 w-5 text-wine" /> {t('admin.settings.music')}</h2>
              <p className="mt-2 max-w-[72ch] text-[11.5px] leading-5 text-muted">{t('admin.settings.musicHelp')}</p>
            </div>
            <button type="button" onClick={() => setMusic((list) => [...list, { id: `music-${Date.now()}`, nameId: '', nameEn: '', url: '', license: '' }])} className="inline-flex items-center gap-1.5 rounded-full border border-navy/15 px-3.5 py-2 text-[11px] font-bold text-navy transition hover:bg-cream"><Plus className="h-3.5 w-3.5" /> {t('admin.settings.addMusic')}</button>
          </div>
          <div className="mt-4 space-y-3">
            {music.map((m, i) => (
              <div key={m.id} className="rounded-2xl border border-navy/10 bg-cream/35 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><label htmlFor={`m-id-${i}`} className="field-label">{t('admin.settings.musicName')} (ID)</label><input id={`m-id-${i}`} className="field-input" value={m.nameId} onChange={(e) => setMusicRow(i, { nameId: e.target.value })} maxLength={100} /></div>
                  <div><label htmlFor={`m-en-${i}`} className="field-label">{t('admin.settings.musicName')} (EN)</label><input id={`m-en-${i}`} className="field-input" value={m.nameEn} onChange={(e) => setMusicRow(i, { nameEn: e.target.value })} maxLength={100} /></div>
                  <div><label htmlFor={`m-url-${i}`} className="field-label">{t('admin.settings.musicUrl')}</label><input id={`m-url-${i}`} className="field-input" value={m.url} onChange={(e) => setMusicRow(i, { url: e.target.value })} placeholder="https://... atau /audio/..." /></div>
                  <div><label htmlFor={`m-lic-${i}`} className="field-label">{t('admin.settings.musicLicense')}</label><input id={`m-lic-${i}`} className="field-input" value={m.license} onChange={(e) => setMusicRow(i, { license: e.target.value })} maxLength={300} /></div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] text-muted">ID: {m.id}</span>
                  <button type="button" onClick={() => setMusic((list) => list.filter((_, idx) => idx !== i))} aria-label={t('common.remove')} className="grid h-8 w-8 place-items-center rounded-full border border-wine/25 text-wine transition hover:bg-wine hover:text-paper"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-navy/10 pt-5">
          <button type="submit" disabled={busy === 'save'} className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 text-xs font-bold text-paper shadow-lg shadow-navy/15 transition hover:-translate-y-0.5 hover:bg-navy-soft disabled:opacity-60">
            {busy === 'save' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {busy === 'save' ? t('common.saving') : t('admin.settings.save')}
          </button>
        </div>
      </form>

      <section className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-7">
        <h2 className="flex items-center gap-2 font-display text-[28px] font-medium leading-none text-navy"><Quote className="h-5 w-5 text-wine" /> {t('admin.settings.testimonials')}</h2>
        <p className="mt-2 max-w-[72ch] text-[11.5px] leading-5 text-muted">{t('admin.settings.testimonialsHelp')}</p>

        {settings.testimonials.length === 0 ? (
          <p className="mt-4 rounded-xl bg-cream/60 px-4 py-4 text-xs text-muted">{t('admin.settings.noTestimonials')}</p>
        ) : (
          <div className="mt-4 space-y-3">
            {settings.testimonials.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 rounded-2xl border border-navy/10 bg-cream/35 p-4">
                <div>
                  <p className="font-display text-xl font-medium italic leading-snug text-navy">“{pick(item.quote, locale)}”</p>
                  <p className="mt-2 text-[11.5px] font-bold text-navy">{item.author} <span className="font-normal text-muted">· {pick(item.role, locale)}</span></p>
                </div>
                <button type="button" onClick={() => removeTestimonial(item.id)} disabled={busy === item.id} aria-label={t('common.delete')} className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-wine/25 text-wine transition hover:bg-wine hover:text-paper disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={addTestimonial} className="mt-6 rounded-2xl border border-navy/10 bg-cream/35 p-4 sm:p-5">
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{t('admin.settings.addTestimonial')}</div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="tq-id" className="field-label">{t('admin.settings.quoteId')}</label><textarea id="tq-id" className="field-input min-h-[90px] resize-y" value={quoteId} onChange={(e) => setQuoteId(e.target.value)} maxLength={600} /></div>
            <div><label htmlFor="tq-en" className="field-label">{t('admin.settings.quoteEn')}</label><textarea id="tq-en" className="field-input min-h-[90px] resize-y" value={quoteEn} onChange={(e) => setQuoteEn(e.target.value)} maxLength={600} /></div>
            <div><label htmlFor="tq-author" className="field-label">{t('admin.settings.author')}</label><input id="tq-author" className="field-input" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={80} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label htmlFor="tq-role-id" className="field-label">{t('admin.settings.roleId')}</label><input id="tq-role-id" className="field-input" value={roleId} onChange={(e) => setRoleId(e.target.value)} maxLength={100} /></div>
              <div><label htmlFor="tq-role-en" className="field-label">{t('admin.settings.roleEn')}</label><input id="tq-role-en" className="field-input" value={roleEn} onChange={(e) => setRoleEn(e.target.value)} maxLength={100} /></div>
            </div>
          </div>
          <button type="submit" disabled={busy === 'testimonial'} className="mt-4 inline-flex items-center gap-2 rounded-full bg-wine px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:bg-wine-dark disabled:opacity-60">
            {busy === 'testimonial' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {t('admin.settings.addTestimonial')}
          </button>
          <p className="mt-2 text-[11px] leading-5 text-muted">{locale === 'id' ? 'Hanya tambahkan ulasan asli dari pelanggan. Ulasan yang dikarang tidak boleh dimasukkan.' : 'Add only real reviews from customers. Do not enter invented reviews.'}</p>
        </form>
      </section>
    </div>
  );
}
