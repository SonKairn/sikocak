'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useI18n, useToast } from './providers';

export function PaymentActions({
  accessKey,
  waHref,
  status,
}: {
  accessKey: string;
  waHref: string;
  status: string;
}) {
  const { t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [sent, setSent] = useState(false);

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        if (status !== 'PENDING' || sent) return;
        setSent(true);
        fetch(`/api/orders/${encodeURIComponent(accessKey)}/waiting`, { method: 'POST', keepalive: true })
          .then((res) => {
            if (res.ok) {
              push(t('order.waitingDone'), 'success');
              setTimeout(() => router.refresh(), 700);
            }
          })
          .catch(() => {
            setSent(false);
          });
      }}
      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8f5f] px-6 py-4 text-sm font-bold text-white shadow-xl shadow-[#1f8f5f]/20 transition hover:-translate-y-0.5 hover:bg-[#187a50]"
    >
      <MessageCircle className="h-4 w-4" /> {t('order.sendWa')}
    </a>
  );
}
