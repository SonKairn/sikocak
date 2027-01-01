'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileAudio, FileImage, Loader2, Trash2 } from 'lucide-react';
import type { MediaItem } from '@/lib/types';
import { UPLOAD_RULES, type UploadPurpose } from '@/lib/constants';
import { deleteMediaAction } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';
import { CopyButton } from './copy-button';
import { UploadButton } from './upload-button';

const PURPOSES: UploadPurpose[] = ['cover', 'template-asset', 'customer-photo', 'customer-audio', 'background-music'];

export function MediaLibrary({ items, cloudinaryReady }: { items: MediaItem[]; cloudinaryReady: boolean }) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [origin, setOrigin] = useState('');
  const [purpose, setPurpose] = useState<UploadPurpose>('cover');
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function remove(item: MediaItem) {
    if (!window.confirm(t('admin.media.confirmDelete'))) return;
    setBusy(item.id);
    try {
      const res = await deleteMediaAction({ source: item.source, publicId: item.publicId, resourceType: item.resourceType });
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
    <div>
      <div className="flex flex-col gap-3 rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="field-label">{t('admin.media.folder')}</div>
          <select value={purpose} onChange={(e) => setPurpose(e.target.value as UploadPurpose)} className="field-input sm:w-[320px]" aria-label={t('admin.media.folder')}>
            {PURPOSES.map((p) => <option key={p} value={p}>{p} — {UPLOAD_RULES[p].label}</option>)}
          </select>
        </div>
        <UploadButton
          purpose={purpose}
          onUploaded={() => router.refresh()}
          label={t('admin.media.upload')}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-wine px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:bg-wine-dark"
        />
      </div>
      {!cloudinaryReady && (
        <p className="mt-3 rounded-xl border border-gold/50 bg-gold/15 px-4 py-3 text-[11.5px] leading-5 text-navy/80">
          {t('admin.media.localNote')} {locale === 'id' ? 'Tambahkan kunci Cloudinary untuk produksi.' : 'Add Cloudinary keys for production.'}
        </p>
      )}

      {items.length === 0 ? (
        <div className="mt-5 rounded-[22px] border border-navy/10 bg-paper p-10 text-center text-sm text-muted">{t('admin.media.empty')}</div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const isAudio = ['mp3', 'm4a', 'wav', 'ogg', 'webm'].includes(item.format.toLowerCase()) || item.resourceType === 'video';
            const fullUrl = item.url.startsWith('/') ? `${origin}${item.url}` : item.url;
            return (
              <article key={item.id} className="flex flex-col overflow-hidden rounded-[20px] border border-navy/10 bg-paper shadow-[0_8px_24px_rgba(23,32,51,0.05)]">
                <div className="grid h-36 place-items-center overflow-hidden bg-sand">
                  {isAudio ? (
                    <FileAudio className="h-10 w-10 text-navy/40" />
                  ) : (
                    <img src={fullUrl} alt={item.originalName || ''} loading="lazy" className="h-full w-full object-cover vintage-photo" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start gap-2">
                    {isAudio ? <FileAudio className="mt-0.5 h-3.5 w-3.5 shrink-0 text-wine" /> : <FileImage className="mt-0.5 h-3.5 w-3.5 shrink-0 text-wine" />}
                    <div className="min-w-0">
                      <div className="truncate text-[12px] font-bold text-navy">{item.originalName || item.publicId}</div>
                      <div className="mt-0.5 truncate text-[10.5px] text-muted">{item.folder}</div>
                      <div className="mt-0.5 text-[10.5px] text-muted">{(item.bytes / 1024).toFixed(0)} KB · {item.format.toUpperCase()}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <CopyButton text={fullUrl} label={t('admin.media.copy')} compact />
                    <button type="button" onClick={() => remove(item)} disabled={busy === item.id} aria-label={t('admin.media.delete')} className="grid h-8 w-8 place-items-center rounded-full border border-wine/25 text-wine transition hover:bg-wine hover:text-paper disabled:opacity-50">
                      {busy === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
