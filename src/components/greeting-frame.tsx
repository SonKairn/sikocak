'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { buildGreetingDocument } from '@/lib/greeting';
import type { TemplatePayload } from '@/lib/types';

/**
 * Sandboxed frame for admin-uploaded template HTML. It has scripts, but no
 * same-origin access, no popups, no forms, and no top navigation.
 */
export function GreetingFrame({
  html,
  payload,
  title,
  className = '',
}: {
  html: string;
  payload: TemplatePayload;
  title: string;
  className?: string;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(760);
  const payloadKey = JSON.stringify(payload);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const srcDoc = useMemo(() => buildGreetingDocument(html, JSON.parse(payloadKey) as TemplatePayload), [html, payloadKey]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;
      const data = event.data as { type?: string; height?: number } | null;
      if (data?.type === 'gutta:resize' && typeof data.height === 'number' && Number.isFinite(data.height)) {
        setHeight(Math.max(720, Math.min(2600, Math.ceil(data.height))));
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <iframe
      ref={frameRef}
      title={title}
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      className={`block w-full rounded-[22px] border-0 bg-navy shadow-2xl shadow-navy/25 ${className}`}
      style={{ height: `${height}px` }}
    />
  );
}
