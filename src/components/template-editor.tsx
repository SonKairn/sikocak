'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, FileCode2, History, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import type { FieldType, Moment, Settings, Template, TemplateField } from '@/lib/types';
import { pick } from '@/lib/format';
import { buildPayload, demoCustomData } from '@/lib/greeting';
import { localizedLines } from '@/lib/validation';
import { BIRTHDAY_FIELDS, MAX_TEMPLATE_BYTES, MAX_TEMPLATE_PRICE_IDR } from '@/lib/constants';
import { saveTemplate, uploadTemplateVersion } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';
import { UploadButton } from './upload-button';
import { GreetingFrame } from './greeting-frame';

export interface VersionMeta {
  id: string;
  version: number;
  fileName: string;
  size: number;
  createdAt: string;
}

interface FieldDraft {
  key: string;
  type: FieldType;
  labelId: string;
  labelEn: string;
  placeholderId: string;
  placeholderEn: string;
  helpId: string;
  helpEn: string;
  required: boolean;
  maxLength: string;
  maxFiles: string;
}

interface MetaState {
  slug: string;
  momentId: string;
  nameId: string;
  nameEn: string;
  descId: string;
  descEn: string;
  coverImage: string;
  featuresId: string;
  featuresEn: string;
  price: string;
  active: boolean;
  order: number;
}

const FIELD_TYPES: FieldType[] = ['text', 'textarea', 'date', 'photos', 'voice', 'music'];

function toDraftFields(fields: TemplateField[]): FieldDraft[] {
  return fields.map((f) => ({
    key: f.key,
    type: f.type,
    labelId: f.label.id,
    labelEn: f.label.en,
    placeholderId: f.placeholder?.id || '',
    placeholderEn: f.placeholder?.en || '',
    helpId: f.help?.id || '',
    helpEn: f.help?.en || '',
    required: f.required,
    maxLength: f.maxLength ? String(f.maxLength) : '',
    maxFiles: f.maxFiles ? String(f.maxFiles) : '',
  }));
}

export function TemplateEditor({
  template,
  moments,
  versions,
  latestHtml,
  latestVersionLabel,
  settings,
}: {
  template: Template | null;
  moments: Moment[];
  versions: VersionMeta[];
  latestHtml: string | null;
  latestVersionLabel: string | null;
  settings: Settings;
}) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [meta, setMeta] = useState<MetaState>({
    slug: template?.slug || 'menara-senja',
    momentId: template?.momentId || moments.find((m) => m.slug === 'birthday')?.id || moments[0]?.id || '',
    nameId: template?.name.id || 'Menara Senja',
    nameEn: template?.name.en || 'The Dusk Tower',
    descId: template?.description.id || 'Sebuah menara kecil menyimpan empat ruang kenangan. Tarik pita, buka surat, temukan foto, dan sampai di puncak untuk satu harapan khusus.',
    descEn: template?.description.en || 'A little tower holds four rooms of memories. Pull the ribbon, open a letter, discover photographs, and reach the top for one final wish.',
    coverImage: template?.coverImage || '/images/gutta-crest.webp',
    featuresId: template ? template.features.map((f) => f.id).join('\n') : 'Gerbang interaktif dengan pita yang bisa ditarik\nEmpat ruang cerita: surat, galeri, jendela harapan, dan meja hadiah\nGaleri dinamis hingga 8 foto\nVoice note dan musik opsional\nPenutup dengan ritual meniup lilin',
    featuresEn: template ? template.features.map((f) => f.en).join('\n') : 'Interactive ribbon-pull entrance\nFour story rooms: letter, gallery, wishing window, and gift table\nDynamic gallery for up to 8 photographs\nOptional voice note and music\nA candle-blowing finale',
    price: String(template?.price || 0),
    active: template?.active ?? true,
    order: template?.order ?? 1,
  });
  const [fields, setFields] = useState<FieldDraft[]>(template ? toDraftFields(template.fields) : toDraftFields(BIRTHDAY_FIELDS));
  const [busy, setBusy] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(latestHtml);
  const [previewVersion, setPreviewVersion] = useState<string | null>(latestVersionLabel);
  const [origin, setOrigin] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const templateId = template?.id || null;
  const paid = Number(meta.price) > 0;

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    setPreviewHtml(latestHtml);
    setPreviewVersion(latestVersionLabel);
  }, [latestHtml, latestVersionLabel]);

  function setM<K extends keyof MetaState>(key: K, value: MetaState[K]) {
    setMeta((m) => ({ ...m, [key]: value }));
  }
  function setF(index: number, patch: Partial<FieldDraft>) {
    setFields((list) => list.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  }

  function buildFields(): TemplateField[] {
    return fields.map((f) => ({
      key: f.key.trim(),
      type: f.type,
      label: { id: f.labelId.trim(), en: f.labelEn.trim() },
      ...(f.placeholderId.trim() && f.placeholderEn.trim() ? { placeholder: { id: f.placeholderId.trim(), en: f.placeholderEn.trim() } } : {}),
      ...(f.helpId.trim() && f.helpEn.trim() ? { help: { id: f.helpId.trim(), en: f.helpEn.trim() } } : {}),
      required: f.required,
      ...(f.type === 'text' || f.type === 'textarea' ? { maxLength: f.maxLength ? Number(f.maxLength) || undefined : undefined } : {}),
      ...(f.type === 'photos' ? { maxFiles: Math.min(10, Math.max(1, Number(f.maxFiles) || 8)) } : {}),
      ...(f.type === 'voice' ? { maxFiles: 1 } : {}),
    }));
  }

  const previewPayload = useMemo(() => {
    if (!previewHtml || !origin) return null;
    const built = buildFields();
    const safeFields = built.filter((f) => f.key && f.label.id && f.label.en);
    return buildPayload({
      fields: demoCustomData(safeFields),
      templateFields: safeFields,
      settings,
      locale,
      assetsBase: origin,
      demo: true,
      expiresAt: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewHtml, origin, settings, locale, fields]);

  async function saveMeta(e: React.FormEvent) {
    e.preventDefault();
    if (!meta.slug.trim() || !meta.nameId.trim() || !meta.nameEn.trim() || !meta.descId.trim() || !meta.descEn.trim()) {
      push(locale === 'id' ? 'Lengkapi slug, nama, dan deskripsi dalam kedua bahasa.' : 'Complete the slug, name, and description in both languages.', 'error');
      return;
    }
    if (fields.length === 0) {
      push(locale === 'id' ? 'Tambahkan minimal satu field personalisasi.' : 'Add at least one personalisation field.', 'error');
      return;
    }
    for (const f of fields) {
      if (!f.key.trim() || !f.labelId.trim() || !f.labelEn.trim()) {
        push(locale === 'id' ? 'Setiap field butuh kunci dan label dalam kedua bahasa.' : 'Every field needs a key and a label in both languages.', 'error');
        return;
      }
    }
    const priceNumber = paid ? Math.round(Number(meta.price)) : 0;
    if (!Number.isFinite(priceNumber) || priceNumber < 0 || priceNumber > MAX_TEMPLATE_PRICE_IDR || (paid && priceNumber <= 0)) {
      push(t('admin.templates.priceError'), 'error');
      return;
    }
    setBusy('meta');
    try {
      const res = await saveTemplate({
        id: templateId || undefined,
        slug: meta.slug.trim().toLowerCase(),
        momentId: meta.momentId,
        name: { id: meta.nameId.trim(), en: meta.nameEn.trim() },
        description: { id: meta.descId.trim(), en: meta.descEn.trim() },
        coverImage: meta.coverImage.trim(),
        features: localizedLines(meta.featuresId, meta.featuresEn),
        fields: buildFields(),
        price: priceNumber,
        active: meta.active,
        order: meta.order,
      });
      if (!res.ok) {
        push(res.error, 'error');
        return;
      }
      push(res.message || t('common.saved'), 'success');
      if (res.data?.created) {
        router.push(`/admin/templates/${res.data.id}`);
      } else {
        router.refresh();
      }
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function uploadHtml(e: React.FormEvent) {
    e.preventDefault();
    if (!templateId) {
      push(t('admin.templates.uploadOnly'), 'error');
      return;
    }
    if (!file) {
      push(locale === 'id' ? 'Pilih satu file .html terlebih dahulu.' : 'Choose one .html file first.', 'error');
      return;
    }
    if (!/\.(html?|HTML?)$/.test(file.name)) {
      push(locale === 'id' ? 'Hanya file .html atau .htm yang diterima. File .py tidak dapat berjalan di Vercel.' : 'Only .html or .htm files are accepted. .py files cannot run on Vercel.', 'error');
      return;
    }
    if (file.size > MAX_TEMPLATE_BYTES) {
      push(locale === 'id' ? 'File terlalu besar. Batasnya 700 KB.' : 'The file is too large. The limit is 700 KB.', 'error');
      return;
    }
    setBusy('upload');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await uploadTemplateVersion(templateId, fd);
      if (!res.ok) {
        push(res.error, 'error');
        return;
      }
      push(res.message || t('admin.templates.uploaded'), 'success');
      const text = await file.text();
      setPreviewHtml(text);
      setPreviewVersion(`v${res.data?.version ?? '?'} · ${file.name}`);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      router.refresh();
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-7 xl:grid-cols-[1fr_0.82fr] xl:items-start">
      <div className="space-y-6">
        <form onSubmit={saveMeta} className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-6">
          <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t('admin.templates.edit')}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="tpl-slug" className="field-label">{t('admin.templates.slug')}</label><input id="tpl-slug" className="field-input" value={meta.slug} onChange={(e) => setM('slug', e.target.value)} placeholder="contoh-ulang-tahun" maxLength={60} /></div>
            <div><label htmlFor="tpl-moment" className="field-label">{t('admin.templates.moment')}</label><select id="tpl-moment" className="field-input" value={meta.momentId} onChange={(e) => setM('momentId', e.target.value)}>{moments.map((m) => <option key={m.id} value={m.id}>{pick(m.name, locale)}</option>)}</select></div>
            <div><label htmlFor="tpl-name-id" className="field-label">{t('admin.templates.nameId')}</label><input id="tpl-name-id" className="field-input" value={meta.nameId} onChange={(e) => setM('nameId', e.target.value)} maxLength={80} /></div>
            <div><label htmlFor="tpl-name-en" className="field-label">{t('admin.templates.nameEn')}</label><input id="tpl-name-en" className="field-input" value={meta.nameEn} onChange={(e) => setM('nameEn', e.target.value)} maxLength={80} /></div>
            <div><label htmlFor="tpl-desc-id" className="field-label">{t('admin.templates.descId')}</label><textarea id="tpl-desc-id" className="field-input min-h-[110px] resize-y" value={meta.descId} onChange={(e) => setM('descId', e.target.value)} maxLength={1000} /></div>
            <div><label htmlFor="tpl-desc-en" className="field-label">{t('admin.templates.descEn')}</label><textarea id="tpl-desc-en" className="field-input min-h-[110px] resize-y" value={meta.descEn} onChange={(e) => setM('descEn', e.target.value)} maxLength={1000} /></div>
            <div><label htmlFor="tpl-feat-id" className="field-label">{t('admin.templates.featuresId')}</label><textarea id="tpl-feat-id" className="field-input min-h-[100px] resize-y" value={meta.featuresId} onChange={(e) => setM('featuresId', e.target.value)} /></div>
            <div><label htmlFor="tpl-feat-en" className="field-label">{t('admin.templates.featuresEn')}</label><textarea id="tpl-feat-en" className="field-input min-h-[100px] resize-y" value={meta.featuresEn} onChange={(e) => setM('featuresEn', e.target.value)} /></div>
            <div className="sm:col-span-2">
              <label htmlFor="tpl-cover" className="field-label">{t('admin.templates.cover')}</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input id="tpl-cover" className="field-input flex-1" value={meta.coverImage} onChange={(e) => setM('coverImage', e.target.value)} placeholder="https://... atau /images/..." />
                <UploadButton purpose="cover" onUploaded={(url) => setM('coverImage', url)} label={locale === 'id' ? 'Unggah sampul' : 'Upload cover'} />
              </div>
            </div>
            <div className="rounded-2xl border border-navy/10 bg-cream/35 p-4 sm:col-span-2">
              <span className="field-label">{t('admin.templates.tier')}</span>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setM('price', '0')} aria-pressed={!paid} className={`rounded-full border px-4 py-2.5 text-xs font-bold transition ${!paid ? 'border-wine bg-wine text-paper' : 'border-navy/15 bg-paper text-navy hover:bg-cream'}`}>{t('admin.templates.tierFree')}</button>
                <button type="button" onClick={() => setM('price', paid ? meta.price : '5000')} aria-pressed={paid} className={`rounded-full border px-4 py-2.5 text-xs font-bold transition ${paid ? 'border-wine bg-wine text-paper' : 'border-navy/15 bg-paper text-navy hover:bg-cream'}`}>{t('admin.templates.tierPaid')}</button>
                {paid && (
                  <span className="flex items-center gap-2">
                    <label htmlFor="tpl-price" className="text-xs font-bold text-muted">Rp</label>
                    <input id="tpl-price" type="number" min={0} max={MAX_TEMPLATE_PRICE_IDR} step={500} className="field-input max-w-[150px]" value={meta.price} onChange={(e) => setM('price', e.target.value)} />
                  </span>
                )}
              </div>
              <p className="mt-2 text-[11px] leading-5 text-muted">{t('admin.templates.priceHelp')}</p>
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold text-navy"><input type="checkbox" checked={meta.active} onChange={(e) => setM('active', e.target.checked)} className="h-4 w-4 accent-[#8e4a3b]" /> {t('admin.templates.active')}</label>
            <div><label htmlFor="tpl-order" className="field-label">{t('admin.templates.order')}</label><input id="tpl-order" type="number" min={0} max={999} className="field-input" value={meta.order} onChange={(e) => setM('order', Number(e.target.value) || 0)} /></div>
          </div>

          <div className="mt-7 border-t border-navy/10 pt-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-[25px] font-medium leading-none text-navy">{t('admin.templates.fields')}</h3>
              <button type="button" onClick={() => setFields((list) => [...list, { key: '', type: 'text', labelId: '', labelEn: '', placeholderId: '', placeholderEn: '', helpId: '', helpEn: '', required: false, maxLength: '', maxFiles: '' }])} className="inline-flex items-center gap-1.5 rounded-full border border-navy/15 px-3.5 py-2 text-[11px] font-bold text-navy transition hover:bg-cream"><Plus className="h-3.5 w-3.5" /> {t('admin.templates.addField')}</button>
            </div>
            <div className="mt-4 space-y-3">
              {fields.length === 0 && <p className="rounded-xl bg-cream/60 px-4 py-4 text-xs text-muted">{locale === 'id' ? 'Belum ada field. Tambahkan field agar pelanggan bisa mengisi data.' : 'No fields yet. Add fields so customers can personalise the greeting.'}</p>}
              {fields.map((f, i) => (
                <div key={i} className="rounded-2xl border border-navy/10 bg-cream/35 p-4">
                  <div className="grid gap-3 sm:grid-cols-[1fr_150px_90px_auto] sm:items-end">
                    <div><label htmlFor={`fld-key-${i}`} className="field-label">{t('admin.templates.fieldKey')}</label><input id={`fld-key-${i}`} className="field-input" value={f.key} onChange={(e) => setF(i, { key: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') })} placeholder="recipientName" maxLength={40} /></div>
                    <div><label htmlFor={`fld-type-${i}`} className="field-label">{t('admin.templates.fieldType')}</label><select id={`fld-type-${i}`} className="field-input" value={f.type} onChange={(e) => setF(i, { type: e.target.value as FieldType })}>{FIELD_TYPES.map((type) => <option key={type} value={type}>{t(`admin.templates.fieldType.${type}`)}</option>)}</select></div>
                    {f.type === 'photos' ? (
                      <div><label htmlFor={`fld-max-${i}`} className="field-label">{t('admin.templates.fieldMaxFiles')}</label><input id={`fld-max-${i}`} type="number" min={1} max={10} className="field-input" value={f.maxFiles || '8'} onChange={(e) => setF(i, { maxFiles: e.target.value })} /></div>
                    ) : (
                      <div><label htmlFor={`fld-max-${i}`} className="field-label">{t('admin.templates.fieldMax')}</label><input id={`fld-max-${i}`} type="number" min={1} max={5000} className="field-input" value={f.maxLength} disabled={!['text', 'textarea'].includes(f.type)} onChange={(e) => setF(i, { maxLength: e.target.value })} /></div>
                    )}
                    <button type="button" onClick={() => setFields((list) => list.filter((_, idx) => idx !== i))} aria-label={t('admin.templates.removeField')} className="grid h-10 w-10 place-items-center rounded-full border border-wine/25 text-wine transition hover:bg-wine hover:text-paper"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div><label htmlFor={`fld-lid-${i}`} className="field-label">{t('admin.templates.fieldLabelId')}</label><input id={`fld-lid-${i}`} className="field-input" value={f.labelId} onChange={(e) => setF(i, { labelId: e.target.value })} maxLength={120} /></div>
                    <div><label htmlFor={`fld-len-${i}`} className="field-label">{t('admin.templates.fieldLabelEn')}</label><input id={`fld-len-${i}`} className="field-input" value={f.labelEn} onChange={(e) => setF(i, { labelEn: e.target.value })} maxLength={120} /></div>
                  </div>
                  <label className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-navy"><input type="checkbox" checked={f.required} onChange={(e) => setF(i, { required: e.target.checked })} className="h-4 w-4 accent-[#8e4a3b]" /> {t('admin.templates.fieldRequired')}</label>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-navy/10 pt-5">
            <button type="submit" disabled={busy === 'meta'} className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-xs font-bold text-paper transition hover:bg-navy-soft disabled:opacity-60">{busy === 'meta' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {busy === 'meta' ? t('common.saving') : t('admin.templates.saveMeta')}</button>
            {templateId && <a href={`/moments/${moments.find((m) => m.id === meta.momentId)?.slug || ''}/${meta.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-wine underline underline-offset-4">{t('admin.templates.liveDemo')}</a>}
          </div>
        </form>

        <form onSubmit={uploadHtml} className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-wine/10 text-wine"><FileCode2 className="h-5 w-5" /></span>
            <div>
              <h2 className="font-display text-[28px] font-medium leading-none text-navy">{t('admin.templates.uploadTitle')}</h2>
              <p className="mt-2 text-[12.5px] leading-6 text-muted">{t('admin.templates.uploadExplain')}</p>
            </div>
          </div>
          {!templateId ? (
            <p className="mt-5 rounded-xl bg-gold/15 px-4 py-3.5 text-xs font-semibold text-navy">{t('admin.templates.uploadOnly')}</p>
          ) : (
            <>
              <div className="mt-5 rounded-2xl border border-dashed border-navy/25 bg-cream/40 p-4">
                <input ref={fileRef} id="tpl-html-file" type="file" accept=".html,.htm,text/html" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-[12px] text-navy file:mr-4 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2.5 file:text-[11px] file:font-bold file:text-paper" />
                <p className="mt-2 text-[11px] leading-5 text-muted">{t('admin.templates.uploadRules')}</p>
              </div>
              <button type="submit" disabled={busy === 'upload' || !file} className="mt-4 inline-flex items-center gap-2 rounded-full bg-wine px-6 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:bg-wine-dark disabled:cursor-not-allowed disabled:opacity-50">{busy === 'upload' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {busy === 'upload' ? t('common.uploading') : t('admin.templates.uploadVersion')}</button>
              {versions.length > 0 && (
                <div className="mt-6 border-t border-navy/10 pt-5">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted"><History className="h-3.5 w-3.5" /> {t('admin.templates.versionHistory')}</div>
                  <ul className="mt-3 space-y-2">
                    {versions.map((v) => (
                      <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/55 px-3.5 py-2.5 text-[11.5px]">
                        <span className="font-bold text-navy">v{v.version} · {v.fileName}</span>
                        <span className="text-muted">{(v.size / 1024).toFixed(1)} KB</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </form>
      </div>

      <aside className="xl:sticky xl:top-24">
        <div className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-[27px] font-medium leading-none text-navy">{t('admin.templates.preview')}</h2>
            {previewVersion && <span className="rounded-full bg-sage/15 px-2.5 py-1 text-[10px] font-bold text-sage">{previewVersion}</span>}
          </div>
          <p className="mt-2 text-[11.5px] leading-5 text-muted">{t('admin.templates.uploadRules')}</p>
          <div className="mt-4">
            {previewHtml && previewPayload ? (
              <GreetingFrame html={previewHtml} payload={previewPayload} title={t('admin.templates.preview')} />
            ) : (
              <div className="grid min-h-[320px] place-items-center rounded-[22px] bg-navy p-8 text-center text-sm leading-6 text-paper/60">
                {templateId ? t('admin.templates.noVersion') : t('admin.templates.uploadOnly')}
              </div>
            )}
          </div>
          {previewHtml && (
            <p className="mt-3 text-[11px] leading-5 text-muted">
              {locale === 'id' ? 'Pratinjau memakai data contoh dan iframe sandbox yang sama dengan halaman publik.' : 'The preview uses sample data and the same sandboxed iframe as the public page.'}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
