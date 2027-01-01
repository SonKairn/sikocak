'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, ImagePlus, Mic, Music2, Trash2, Upload } from 'lucide-react';
import type { CustomData, Package, Settings, Template, TemplateField } from '@/lib/types';
import { formatIDR, pick, templatePriceOf } from '@/lib/format';
import { loadDraft, saveDraft } from '@/lib/draft';
import { uploadErrorMessage, uploadToStorage } from '@/lib/upload-client';
import { useI18n, useToast } from './providers';

function photoPreviewUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.hostname === 'res.cloudinary.com' && /\/image\/upload\//.test(parsed.pathname)) {
      const path = parsed.pathname;
      if (!/\/upload\/(?:[^/]*,)?f_auto(?:,|\/)/.test(path)) {
        parsed.pathname = path.replace('/image/upload/', '/image/upload/f_auto,q_auto:good,w_360,c_limit/');
      }
    }
    return parsed.toString();
  } catch {
    return value;
  }
}

export function CustomizeFlow({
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
  const musicOptions = settings.musicOptions || [];
  const initial: CustomData = {};
  for (const field of template.fields) {
    if (field.type === 'photos') initial[field.key] = [];
    else if (field.type === 'music') initial[field.key] = musicOptions[0]?.id || '';
    else initial[field.key] = '';
  }
  const [data, setData] = useState<CustomData>(initial);
  const [draftReady, setDraftReady] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const minPrice = packages.length ? Math.min(...packages.map((p) => p.price)) : 0;
  const tplPrice = templatePriceOf(template);
  const formSteps = [
    {
      id: 'identity',
      title: locale === 'id' ? 'Orang dan momen' : 'People and the occasion',
      description: locale === 'id' ? 'Mulai dari siapa yang menerima hadiah ini dan tanggal yang ingin dikenang.' : 'Start with the person receiving this gift and the date worth remembering.',
      fields: template.fields.filter((field) => field.type === 'text' || field.type === 'date'),
    },
    {
      id: 'memories',
      title: locale === 'id' ? 'Foto kenangan' : 'Memory photographs',
      description: locale === 'id' ? 'Pilih beberapa potongan cerita. Susunan foto akan diolah menjadi galeri interaktif.' : 'Choose a few pieces of the story. Your photographs will become an interactive gallery.',
      fields: template.fields.filter((field) => field.type === 'photos'),
    },
    {
      id: 'letter',
      title: locale === 'id' ? 'Surat dan suara' : 'Letter and sound',
      description: locale === 'id' ? 'Tulis pesan utama, tambahkan rahasia kecil, atau sisipkan rekaman suara.' : 'Write the main message, add a small secret, or include a voice recording.',
      fields: template.fields.filter((field) => field.type !== 'text' && field.type !== 'date' && field.type !== 'photos'),
    },
  ].filter((step) => step.fields.length > 0);
  const activeStepIndex = Math.min(stepIndex, Math.max(0, formSteps.length - 1));
  const activeStep = formSteps[activeStepIndex];
  const isLastStep = activeStepIndex === formSteps.length - 1;

  useEffect(() => {
    const saved = loadDraft(template.id);
    if (saved?.customData) setData((current) => ({ ...current, ...saved.customData }));
    setDraftReady(true);
  }, [template.id]);

  useEffect(() => {
    if (draftReady) saveDraft(template.id, data);
  }, [data, draftReady, template.id]);

  function setValue(key: string, value: string | string[]) {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function movePhoto(key: string, index: number, direction: -1 | 1) {
    const current = data[key];
    if (!Array.isArray(current)) return;
    const target = index + direction;
    if (target < 0 || target >= current.length) return;
    const next = [...current];
    [next[index], next[target]] = [next[target], next[index]];
    setValue(key, next);
  }

  async function uploadFiles(field: TemplateField, files: FileList | null) {
    if (!files || files.length === 0) return;
    const chosenFileCount = files.length;
    setBusy(field.key);
    try {
      if (field.type === 'photos') {
        const current = Array.isArray(data[field.key]) ? (data[field.key] as string[]) : [];
        const max = field.maxFiles || 8;
        const slots = Math.max(0, max - current.length);
        const selected = Array.from(files).slice(0, slots);
        if (selected.length === 0) {
          push(locale === 'id' ? `Maksimal ${max} foto.` : `Up to ${max} photos.`, 'error');
          return;
        }
        const uploaded: string[] = [];
        for (const file of selected) {
          const result = await uploadToStorage('customer-photo', file);
          uploaded.push(result.url);
        }
        setValue(field.key, [...current, ...uploaded]);
        if (selected.length < chosenFileCount) {
          push(locale === 'id' ? `Maksimal ${max} foto. ${selected.length} foto ditambahkan.` : `Up to ${max} photos. Added ${selected.length}.`, 'error');
        }
      } else if (field.type === 'voice') {
        const result = await uploadToStorage('customer-audio', files[0]);
        setValue(field.key, result.url);
      }
    } catch (error) {
      const code = error instanceof Error ? error.message : 'NETWORK';
      push(uploadErrorMessage(locale, code), 'error');
    } finally {
      setBusy(null);
    }
  }

  function validate(fieldsToCheck: TemplateField[] = template.fields): boolean {
    const next: Record<string, string> = {};
    for (const field of fieldsToCheck) {
      const value = data[field.key];
      if (field.type === 'photos') {
        const list = Array.isArray(value) ? value : [];
        if (field.required && list.length === 0) next[field.key] = t('common.required');
      } else {
        const text = typeof value === 'string' ? value.trim() : '';
        if (field.required && !text) next[field.key] = t('common.required');
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function nextStep() {
    if (busy) return;
    if (!activeStep || !validate(activeStep.fields)) {
      push(t('customize.missing'), 'error');
      return;
    }
    setStepIndex((current) => Math.min(current + 1, formSteps.length - 1));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!validate()) {
      push(t('customize.missing'), 'error');
      return;
    }
    saveDraft(template.id, data);
    router.push(`/preview/${template.id}`);
  }

  const backHref = `/moments/${momentSlug}/${template.slug}`;

  return (
    <div className="paper-grain pb-24">
      <div className="mx-auto max-w-[1240px] px-5 pt-8 sm:px-8">
        <Link href={backHref} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-muted transition hover:text-navy">
          <ArrowLeft className="h-4 w-4" /> {pick(template.name, locale)}
        </Link>
      </div>

      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 pt-8 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-wine">{t('customize.eyebrow')}</div>
          <h1 className="mt-4 max-w-[15ch] font-display text-[clamp(2.8rem,6vw,4.7rem)] font-medium leading-[0.9] tracking-[-0.025em] text-navy">
            {t('customize.title')}
          </h1>
          <p className="mt-5 max-w-[56ch] text-[15px] leading-7 text-muted">{t('customize.body')}</p>

          <form onSubmit={submit} noValidate className="mt-9 space-y-6">
            <div className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-wine">{locale === 'id' ? `Tahap ${activeStepIndex + 1} dari ${formSteps.length}` : `Step ${activeStepIndex + 1} of ${formSteps.length}`}</span>
                <span className="text-[10px] font-semibold text-muted">{locale === 'id' ? 'Draft tersimpan otomatis' : 'Draft autosaved'}</span>
              </div>
              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {formSteps.map((step, index) => <span key={step.id} className={`h-1.5 flex-1 rounded-full transition-colors ${index <= activeStepIndex ? 'bg-wine' : 'bg-navy/10'}`} />)}
              </div>
              <h2 className="mt-5 font-display text-[30px] font-medium leading-none text-navy">{activeStep?.title}</h2>
              <p className="mt-2 text-xs leading-5 text-muted">{activeStep?.description}</p>
            </div>

            {(activeStep?.fields || []).map((field) => (
              <div key={field.key} className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-6">
                <label htmlFor={`field-${field.key}`} className="field-label flex items-baseline justify-between gap-3">
                  <span>
                    {pick(field.label, locale)}
                    {field.required ? <span className="ml-1 text-wine">*</span> : <span className="ml-2 font-medium normal-case tracking-normal text-muted/80">({t('common.optional')})</span>}
                  </span>
                  {field.maxLength && (field.type === 'text' || field.type === 'textarea') && (
                    <span className="shrink-0 text-[10px] font-medium normal-case tracking-normal text-muted">
                      {String(data[field.key] || '').length}/{field.maxLength}
                    </span>
                  )}
                </label>
                {field.help && <p className="mb-3 text-xs leading-5 text-muted">{pick(field.help, locale)}</p>}

                {(field.type === 'text' || field.type === 'date') && (
                  <input
                    id={`field-${field.key}`}
                    type={field.type === 'date' ? 'date' : 'text'}
                    className="field-input"
                    value={typeof data[field.key] === 'string' ? (data[field.key] as string) : ''}
                    placeholder={pick(field.placeholder, locale)}
                    maxLength={field.maxLength}
                    onChange={(e) => setValue(field.key, e.target.value)}
                    aria-invalid={Boolean(errors[field.key])}
                  />
                )}

                {field.type === 'textarea' && (
                  <textarea
                    id={`field-${field.key}`}
                    className="field-input min-h-[140px] resize-y leading-7"
                    value={typeof data[field.key] === 'string' ? (data[field.key] as string) : ''}
                    placeholder={pick(field.placeholder, locale)}
                    maxLength={field.maxLength}
                    onChange={(e) => setValue(field.key, e.target.value)}
                    aria-invalid={Boolean(errors[field.key])}
                  />
                )}

                {field.type === 'music' && (
                  <div id={`field-${field.key}`} className="grid gap-2 sm:grid-cols-2">
                    {musicOptions.length === 0 && (
                      <p className="text-sm text-muted">{locale === 'id' ? 'Belum ada pilihan musik.' : 'No music choices yet.'}</p>
                    )}
                    {musicOptions.map((music) => {
                      const selected = data[field.key] === music.id;
                      return (
                        <button
                          type="button"
                          key={music.id}
                          onClick={() => setValue(field.key, music.id)}
                          aria-pressed={selected}
                          className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
                            selected ? 'border-wine bg-wine/8 shadow-sm' : 'border-navy/10 bg-cream/40 hover:bg-cream'
                          }`}
                        >
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${selected ? 'bg-wine text-paper' : 'bg-navy/8 text-navy'}`}>
                            <Music2 className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-navy">{pick(music.name, locale)}</span>
                            <span className="block text-[11px] text-muted">{locale === 'id' ? 'Musik latar lembut' : 'Soft background music'}</span>
                          </span>
                          {selected && <Check className="h-4 w-4 shrink-0 text-wine" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {field.type === 'photos' && (
                  <div>
                    <div className="flex flex-wrap gap-3">
                      {(Array.isArray(data[field.key]) ? (data[field.key] as string[]) : []).map((url, i) => (
                        <div key={`${url}-${i}`} className="group relative h-28 w-28 overflow-hidden rounded-xl border border-navy/10 bg-sand">
                          <img src={photoPreviewUrl(url)} alt="" loading="lazy" className="h-full w-full object-cover vintage-photo" />
                          <button
                            type="button"
                            onClick={() => setValue(field.key, (data[field.key] as string[]).filter((_, idx) => idx !== i))}
                            aria-label={`${t('common.remove')} ${i + 1}`}
                            className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-navy/85 text-paper transition hover:bg-wine"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <div className="absolute inset-x-1 bottom-1 flex items-center justify-between">
                            <button type="button" onClick={() => movePhoto(field.key, i, -1)} disabled={i === 0} aria-label={locale === 'id' ? `Geser foto ${i + 1} ke kiri` : `Move photo ${i + 1} left`} className="grid h-7 w-7 place-items-center rounded-full bg-navy/85 text-paper transition hover:bg-wine disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
                            <span className="rounded-full bg-navy/80 px-2 py-1 text-[9px] font-bold text-paper">{i + 1}</span>
                            <button type="button" onClick={() => movePhoto(field.key, i, 1)} disabled={i === (data[field.key] as string[]).length - 1} aria-label={locale === 'id' ? `Geser foto ${i + 1} ke kanan` : `Move photo ${i + 1} right`} className="grid h-7 w-7 place-items-center rounded-full bg-navy/85 text-paper transition hover:bg-wine disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
                          </div>
                        </div>
                      ))}
                      {(Array.isArray(data[field.key]) ? (data[field.key] as string[]).length : 0) < (field.maxFiles || 8) && (
                        <label
                          htmlFor={`field-${field.key}`}
                          className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-navy/25 bg-cream/50 text-center text-[11px] font-semibold text-navy/65 transition hover:border-wine hover:bg-cream"
                        >
                          {busy === field.key ? <span className="text-[11px]">{t('common.uploading')}</span> : <><ImagePlus className="h-5 w-5" /><span>{t('customize.uploadPhoto')}</span></>}
                        </label>
                      )}
                    </div>
                    <input
                      id={`field-${field.key}`}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      multiple={(field.maxFiles || 8) > 1}
                      className="sr-only"
                      disabled={busy === field.key}
                      onChange={(e) => {
                        void uploadFiles(field, e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <p className="mt-2 text-[11px] text-muted">{t('customize.photoHelp')}</p>
                  </div>
                )}

                {field.type === 'voice' && (
                  <div>
                    {typeof data[field.key] === 'string' && data[field.key] ? (
                      <div className="flex flex-col gap-3 rounded-xl border border-navy/10 bg-cream/50 p-3 sm:flex-row sm:items-center">
                        <audio controls src={data[field.key] as string} className="h-9 w-full max-w-full sm:flex-1" />
                        <button type="button" onClick={() => setValue(field.key, '')} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-navy/15 px-3.5 py-2 text-[11px] font-bold text-navy transition hover:bg-paper">
                          <Trash2 className="h-3.5 w-3.5" /> {t('common.remove')}
                        </button>
                      </div>
                    ) : (
                      <label
                        htmlFor={`field-${field.key}`}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-navy/15 bg-cream/50 px-5 py-3 text-xs font-bold text-navy transition hover:bg-cream"
                      >
                        {busy === field.key ? <>{t('common.uploading')}</> : <><Mic className="h-4 w-4" /> {t('customize.uploadAudio')}</>}
                      </label>
                    )}
                    <input
                      id={`field-${field.key}`}
                      type="file"
                      accept=".mp3,.m4a,.wav,.ogg,audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg"
                      className="sr-only"
                      disabled={busy === field.key}
                      onChange={(e) => {
                        void uploadFiles(field, e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <p className="mt-2 text-[11px] text-muted">{t('customize.audioHelp')}</p>
                  </div>
                )}

                {errors[field.key] && <p className="mt-2 text-xs font-semibold text-wine">{errors[field.key]}</p>}
              </div>
            ))}

            <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              {activeStepIndex > 0 ? (
                <button type="button" disabled={Boolean(busy)} onClick={() => setStepIndex((current) => Math.max(0, current - 1))} className="inline-flex items-center justify-center gap-2 rounded-full border border-navy/15 px-5 py-3.5 text-xs font-bold text-navy transition hover:bg-paper">
                  <ArrowLeft className="h-4 w-4" /> {t('common.back')}
                </button>
              ) : (
                <Link href={backHref} className="inline-flex items-center justify-center gap-2 rounded-full border border-navy/15 px-5 py-3.5 text-xs font-bold text-navy transition hover:bg-paper">
                  <ArrowLeft className="h-4 w-4" /> {t('common.back')}
                </Link>
              )}
              {isLastStep ? (
                <button type="submit" disabled={Boolean(busy)} className="inline-flex items-center justify-center gap-2 rounded-full bg-wine px-7 py-4 text-sm font-bold text-paper shadow-xl shadow-wine/20 transition hover:-translate-y-0.5 hover:bg-wine-dark">
                  {locale === 'id' ? 'Lihat preview hadiah' : 'Preview your gift'} <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button type="button" disabled={Boolean(busy)} onClick={nextStep} className="inline-flex items-center justify-center gap-2 rounded-full bg-wine px-7 py-4 text-sm font-bold text-paper shadow-xl shadow-wine/20 transition hover:-translate-y-0.5 hover:bg-wine-dark">
                  {locale === 'id' ? 'Lanjutkan' : 'Continue'} <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-[26px] border border-navy/10 bg-paper shadow-[0_18px_50px_rgba(23,32,51,0.09)]">
            <div className="relative aspect-[16/10] bg-sand">
              <img src={template.coverImage} alt="" className="h-full w-full object-cover vintage-photo" />
              <span className="tape absolute right-6 top-4 h-5 w-16 rotate-3" />
            </div>
            <div className="p-6">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-wine">{locale === 'id' ? 'Kamu sedang membuat' : 'You are creating'}</div>
              <h2 className="mt-2 font-display text-[32px] font-medium leading-none text-navy">{pick(template.name, locale)}</h2>
              <div className="mt-5 flex items-end justify-between border-t border-navy/10 pt-5">
                <span className="text-xs font-semibold text-muted">{t('common.from')}</span>
                <span className="font-display text-3xl font-semibold text-navy">{packages.length ? formatIDR(minPrice + tplPrice) : '—'}</span>
              </div>
              <ul className="mt-5 space-y-2.5 text-[12.5px] leading-5 text-muted">
                <li className="flex gap-2.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" /> {locale === 'id' ? 'Isian masuk ke dalam cerita, bukan ditempel.' : 'Your details become part of the story.'}</li>
                <li className="flex gap-2.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" /> {tplPrice > 0 ? (locale === 'id' ? `Total = paket + template (${formatIDR(tplPrice)}).` : `Total = package + template (${formatIDR(tplPrice)}).`) : (locale === 'id' ? 'Template gratis. Harga paket adalah total akhir.' : 'Free template. The package price is the final total.')}</li>
                <li className="flex gap-2.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" /> {locale === 'id' ? 'Pembayaran manual lewat QRIS dan WhatsApp.' : 'Manual payment through QRIS and WhatsApp.'}</li>
              </ul>
              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-cream/70 p-3.5 text-[11.5px] leading-5 text-muted">
                <Upload className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {t('customize.draft')}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
