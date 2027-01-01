'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Clock, Copy, ExternalLink, Loader2, MessageCircle, RefreshCw, Save, Send, X } from 'lucide-react';
import type { Order, Publication } from '@/lib/types';
import { deliveryMessage, formatDate, pick, publicGreetingUrl, waLink } from '@/lib/format';
import { extendGreetingAction, saveProofReference, updateOrderAction } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';
import { CopyButton } from './copy-button';

export function OrderDetailActions({
  order,
  publication,
  adminWhatsapp,
}: {
  order: Order;
  publication: Publication | null;
  adminWhatsapp: string;
}) {
  const { locale, t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [proofRef, setProofRef] = useState(order.paymentProofRef || '');
  const [days, setDays] = useState('3');
  const [extendNote, setExtendNote] = useState('');
  const [token, setToken] = useState(order.publicToken || '');
  const [origin, setOrigin] = useState('');

  const url = token ? publicGreetingUrl((origin || (typeof window !== 'undefined' ? window.location.origin : '')), token) : '';

  async function runAction(action: 'waiting' | 'review' | 'approve' | 'reject' | 'publish') {
    if (busy) return;
    if (action === 'approve' && !window.confirm(t('admin.orders.confirmApprove'))) return;
    if (action === 'reject' && !window.confirm(t('admin.orders.confirmReject'))) return;
    if (action === 'publish' && !window.confirm(t('admin.orders.confirmPublish'))) return;
    if (action === 'reject' && reason.trim().length < 3) {
      push(locale === 'id' ? 'Tulis alasan penolakan terlebih dahulu.' : 'Write the rejection reason first.', 'error');
      return;
    }
    setBusy(action);
    try {
      const res = await updateOrderAction(order.id, action, action === 'reject' ? reason.trim() : undefined);
      if (!res.ok) {
        push(res.error, 'error');
        router.refresh();
        return;
      }
      push(res.message || t('common.saved'), 'success');
      if (action === 'publish' && res.data?.token) {
        setToken(res.data.token);
        setOrigin(window.location.origin);
      }
      router.refresh();
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function saveProof() {
    setBusy('proof');
    try {
      const res = await saveProofReference(order.id, proofRef);
      if (res.ok) push(res.message || t('common.saved'), 'success');
      else push(res.error, 'error');
      router.refresh();
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function extend() {
    const n = Number(days);
    if (!Number.isInteger(n) || n < 1 || n > 365) {
      push(locale === 'id' ? 'Jumlah hari harus antara 1 dan 365.' : 'Days must be between 1 and 365.', 'error');
      return;
    }
    setBusy('extend');
    try {
      const res = await extendGreetingAction({ accessKey: order.id, days: n, note: extendNote.trim() || undefined });
      if (res.ok) {
        push(res.message || t('admin.published.extended'), 'success');
        setExtendNote('');
      } else push(res.error, 'error');
      router.refresh();
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(null);
    }
  }

  const status = order.status;
  const activeToken = token || order.publicToken || '';
  const activeUrl = activeToken ? publicGreetingUrl((origin || (typeof window !== 'undefined' ? window.location.origin : '')), activeToken) : '';

  return (
    <div className="space-y-6">
      {activeToken && (
        <section className="rounded-[22px] bg-navy p-5 text-paper shadow-xl shadow-navy/15 sm:p-6">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">{t('order.published')}</div>
          <div className="mt-2 break-all font-mono text-[11.5px] leading-5 text-paper/85">{activeUrl}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyButton text={activeUrl} label={t('admin.published.copyLink')} className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-xs font-bold text-navy transition hover:bg-white" />
            <a href={waLink(adminWhatsapp, deliveryMessage(order, activeUrl, locale))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#1f8f5f] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#187a50]">
              <MessageCircle className="h-3.5 w-3.5" /> {t('admin.published.waDelivery')}
            </a>
            <a href={`/g/${activeToken}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-4 py-2.5 text-xs font-bold text-paper transition hover:bg-paper/10">
              {t('admin.published.open')} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>
      )}

      <section className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-6">
        <h2 className="font-display text-[27px] font-medium leading-none text-navy">{t('admin.orders.actions')}</h2>

        {status === 'PENDING' && (
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button type="button" onClick={() => runAction('waiting')} disabled={Boolean(busy)} className="inline-flex items-center justify-center gap-2 rounded-full border border-navy/15 px-5 py-3 text-xs font-bold text-navy transition hover:bg-cream disabled:opacity-60">
              {busy === 'waiting' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />} {t('admin.orders.markWaiting')}
            </button>
            <button type="button" onClick={() => runAction('review')} disabled={Boolean(busy)} className="inline-flex items-center justify-center gap-2 rounded-full bg-wine px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:bg-wine-dark disabled:opacity-60">
              {busy === 'review' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t('admin.orders.markReview')}
            </button>
          </div>
        )}

        {status === 'WAITING_PAYMENT' && (
          <button type="button" onClick={() => runAction('review')} disabled={Boolean(busy)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-wine px-5 py-3.5 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:bg-wine-dark disabled:opacity-60 sm:w-auto">
            {busy === 'review' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t('admin.orders.markReview')}
          </button>
        )}

        {status === 'REJECTED' && (
          <button type="button" onClick={() => runAction('review')} disabled={Boolean(busy)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy px-5 py-3.5 text-xs font-bold text-paper transition hover:bg-navy-soft disabled:opacity-60 sm:w-auto">
            {busy === 'review' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} {t('admin.orders.markReview')}
          </button>
        )}

        {status === 'PAYMENT_REVIEW' && (
          <div className="mt-4">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button type="button" onClick={() => runAction('approve')} disabled={Boolean(busy)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-sage px-5 py-3.5 text-xs font-bold text-white shadow-lg shadow-sage/20 transition hover:brightness-95 disabled:opacity-60">
                {busy === 'approve' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {t('admin.orders.approve')}
              </button>
            </div>
            <div className="mt-5 rounded-2xl border border-wine/20 bg-wine/[0.04] p-4">
              <label htmlFor="reject-reason" className="field-label">{t('admin.orders.rejectReason')}</label>
              <textarea id="reject-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder={t('admin.orders.rejectPlaceholder')} className="field-input min-h-[84px] resize-y" />
              <button type="button" onClick={() => runAction('reject')} disabled={Boolean(busy)} className="mt-3 inline-flex items-center justify-center gap-2 rounded-full border border-wine/40 px-5 py-2.5 text-xs font-bold text-wine transition hover:bg-wine hover:text-paper disabled:opacity-60">
                {busy === 'reject' ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} {t('admin.orders.reject')}
              </button>
            </div>
          </div>
        )}

        {status === 'APPROVED' && (
          <div className="mt-4">
            <p className="text-[12.5px] leading-6 text-muted">
              {locale === 'id'
                ? `Pembayaran sudah disetujui. Saat diterbitkan, link aktif selama ${order.durationDays} hari dan token acak dibuat sekali.`
                : `Payment is approved. When published, the link is active for ${order.durationDays} day(s) and a random token is created once.`}
            </p>
            <button type="button" onClick={() => runAction('publish')} disabled={Boolean(busy)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-wine px-6 py-3.5 text-sm font-bold text-paper shadow-xl shadow-wine/20 transition hover:-translate-y-0.5 hover:bg-wine-dark disabled:opacity-60 sm:w-auto">
              {busy === 'publish' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {busy === 'publish' ? t('admin.orders.publishing') : t('admin.orders.publish')}
            </button>
          </div>
        )}

        {(status === 'PUBLISHED' || status === 'EXPIRED') && (
          <div className="mt-4">
            {publication && (
              <div className="mb-4 rounded-xl bg-cream/70 px-4 py-3 text-[12px] text-navy">
                <span className="text-muted">{t('admin.published.expires')}: </span>
                <b>{formatDate(publication.expiresAt, locale, true)}</b>
                {publication.extendedDays > 0 && <span className="ml-2 text-muted">· {t('admin.published.extendedBy', { days: publication.extendedDays })}</span>}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
              <div>
                <label htmlFor="extend-days" className="field-label">{t('admin.published.extendDays')}</label>
                <input id="extend-days" type="number" min={1} max={365} value={days} onChange={(e) => setDays(e.target.value)} className="field-input" />
              </div>
              <div>
                <label htmlFor="extend-note" className="field-label">{t('admin.published.extendNote')}</label>
                <input id="extend-note" value={extendNote} onChange={(e) => setExtendNote(e.target.value)} maxLength={300} className="field-input" placeholder={locale === 'id' ? 'Contoh: permintaan pelanggan via WhatsApp' : 'e.g. customer request on WhatsApp'} />
              </div>
            </div>
            <button type="button" onClick={extend} disabled={Boolean(busy)} className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-navy/15 transition hover:bg-navy-soft disabled:opacity-60">
              {busy === 'extend' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />} {t('admin.published.extendConfirm')}
            </button>
            <p className="mt-2 text-[11px] leading-5 text-muted">
              {locale === 'id' ? 'Perpanjangan dihitung dari tanggal berakhir saat ini. Jika sudah kedaluwarsa, dihitung dari sekarang.' : 'The extension starts from the current expiry. If already expired, it starts from now.'}
            </p>
          </div>
        )}

        {status === 'PENDING' && (
          <p className="mt-3 text-[11px] leading-5 text-muted">
            {locale === 'id' ? 'Pilih “Bukti diterima” jika pelanggan sudah mengirim bukti lewat WhatsApp. Tidak ada status lunas otomatis.' : 'Choose “Proof received” when the customer has sent proof on WhatsApp. No automatic paid status exists.'}
          </p>
        )}
      </section>

      <section className="rounded-[22px] border border-navy/10 bg-paper p-5 shadow-[0_10px_30px_rgba(23,32,51,0.05)] sm:p-6">
        <label htmlFor="proof-ref" className="field-label">{t('admin.orders.paymentRef')}</label>
        <textarea id="proof-ref" value={proofRef} onChange={(e) => setProofRef(e.target.value)} maxLength={500} placeholder={t('admin.orders.paymentRefPlaceholder')} className="field-input min-h-[86px] resize-y" />
        <button type="button" onClick={saveProof} disabled={Boolean(busy)} className="mt-3 inline-flex items-center justify-center gap-2 rounded-full border border-navy/15 px-5 py-2.5 text-xs font-bold text-navy transition hover:bg-cream disabled:opacity-60">
          {busy === 'proof' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {t('admin.orders.saveProof')}
        </button>
        <p className="mt-2 text-[11px] leading-5 text-muted">
          {locale === 'id' ? 'Catat referensi bukti yang dikirim pelanggan lewat WhatsApp. Bukti asli tetap berada di chat WhatsApp admin.' : 'Record the reference of the proof the customer sent on WhatsApp. The original proof stays in the admin WhatsApp chat.'}
        </p>
      </section>
    </div>
  );
}
