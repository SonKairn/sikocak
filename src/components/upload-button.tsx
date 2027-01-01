'use client';

import { useId, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { UPLOAD_RULES, type UploadPurpose } from '@/lib/constants';
import { uploadErrorMessage, uploadToStorage } from '@/lib/upload-client';
import { useI18n, useToast } from './providers';

export function UploadButton({
  purpose,
  onUploaded,
  label,
  className = '',
}: {
  purpose: UploadPurpose;
  onUploaded: (url: string, publicId?: string) => void;
  label?: string;
  className?: string;
}) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const rule = UPLOAD_RULES[purpose];
  const accept = rule.extensions.map((e) => `.${e}`).join(',');

  async function handle(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const res = await uploadToStorage(purpose, file);
      onUploaded(res.url, res.publicId);
      push(t('common.saved'), 'success');
    } catch (error) {
      push(uploadErrorMessage(locale, error instanceof Error ? error.message : 'NETWORK'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <label
        htmlFor={id}
        className={
          className ||
          `inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-navy/15 bg-paper px-4 py-2.5 text-[11.5px] font-bold text-navy transition hover:bg-cream ${busy ? 'pointer-events-none opacity-60' : ''}`
        }
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
        {busy ? t('common.uploading') : label || t('common.upload')}
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          void handle(file);
        }}
      />
    </>
  );
}
