'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useI18n, useToast } from './providers';

export function CopyButton({
  text,
  label,
  copiedLabel,
  className = '',
  compact = false,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const { push } = useToast();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      setCopied(true);
      push(t('common.copied'), 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      push(t('common.error'), 'error');
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={
        className ||
        `inline-flex items-center justify-center gap-2 rounded-full border border-navy/15 bg-paper px-4 ${
          compact ? 'py-2 text-[11.5px]' : 'py-2.5 text-xs'
        } font-bold text-navy transition hover:bg-white`
      }
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? copiedLabel || t('common.copied') : label || t('common.copy')}
    </button>
  );
}
