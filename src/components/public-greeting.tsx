'use client';

import { useMemo } from 'react';
import type { TemplatePayload } from '@/lib/types';
import { GreetingFrame } from './greeting-frame';
import { LanguageToggle } from './language-toggle';
import { useI18n } from './providers';

/** Public greeting shell. It contains no admin UI and sends content only to the sandboxed iframe. */
export function PublicGreeting({ html, payload }: { html: string; payload: TemplatePayload }) {
  const { locale } = useI18n();
  const livePayload = useMemo<TemplatePayload>(() => ({ ...payload, locale }), [payload, locale]);
  return (
    <div className="dark-grain min-h-screen px-2 py-3 sm:px-5 sm:py-5">
      <div className="mx-auto max-w-[900px]">
        <div className="mb-2 flex justify-end px-1">
          <LanguageToggle light />
        </div>
        <GreetingFrame html={html} payload={livePayload} title={livePayload.recipientName} className="rounded-[22px]" />
        <p className="py-4 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/35">
          Gutta Moments · Small Moments, Meaningful Memories.
        </p>
      </div>
    </div>
  );
}
