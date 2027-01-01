import { DAY_MS } from './constants';
import type { Order, OrderStatus, Publication } from './types';

export const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'WAITING_PAYMENT',
  'PAYMENT_REVIEW',
  'APPROVED',
  'REJECTED',
  'PUBLISHED',
  'EXPIRED',
];

type AdminAction = 'waiting' | 'review' | 'approve' | 'reject' | 'publish' | 'expire';

/** Allowed transitions caused by an admin action. */
const ADMIN_TRANSITIONS: Record<AdminAction, OrderStatus[]> = {
  waiting: ['PENDING'],
  review: ['PENDING', 'WAITING_PAYMENT', 'REJECTED'],
  approve: ['PAYMENT_REVIEW'],
  reject: ['PAYMENT_REVIEW'],
  publish: ['APPROVED'],
  expire: ['PUBLISHED'],
};

export function canAdminTransition(from: OrderStatus, action: AdminAction): boolean {
  return ADMIN_TRANSITIONS[action].includes(from);
}

export function adminTransitionError(from: OrderStatus, action: AdminAction): string | null {
  if (canAdminTransition(from, action)) return null;
  switch (action) {
    case 'review':
      return `Order berstatus ${from} tidak bisa masuk pemeriksaan.`;
    case 'approve':
      return from === 'APPROVED' || from === 'PUBLISHED'
        ? 'Order ini sudah disetujui. Persetujuan ganda dicegah.'
        : 'Hanya order yang sedang diperiksa yang bisa disetujui.';
    case 'reject':
      return 'Hanya order yang sedang diperiksa yang bisa ditolak.';
    case 'publish':
      return from === 'PUBLISHED' || from === 'EXPIRED'
        ? 'Order ini sudah pernah diterbitkan. Penerbitan ganda dicegah.'
        : 'Hanya order yang sudah disetujui yang bisa diterbitkan.';
    default:
      return `Aksi tidak diizinkan dari status ${from}.`;
  }
}

export function canCustomerStartPayment(from: OrderStatus): boolean {
  return from === 'PENDING';
}

export function isPublishedStatus(status: OrderStatus): boolean {
  return status === 'PUBLISHED' || status === 'EXPIRED';
}

export function computeExpiry(publishedAt: Date, durationDays: number): Date {
  return new Date(publishedAt.getTime() + durationDays * DAY_MS);
}

export function isExpired(expiresAt: string | Date, now = new Date()): boolean {
  return new Date(expiresAt).getTime() <= now.getTime();
}

/** Extension starts from the current expiry, or from now when already expired. */
export function extendExpiry(currentExpiresAt: string | Date, days: number, now = new Date()): Date {
  if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('INVALID_EXTENSION_DAYS');
  const current = new Date(currentExpiresAt).getTime();
  const base = current > now.getTime() ? current : now.getTime();
  return new Date(base + days * DAY_MS);
}

export function paymentActionLabel(status: OrderStatus): string {
  switch (status) {
    case 'PENDING':
      return 'Belum dibayar';
    case 'WAITING_PAYMENT':
      return 'Menunggu pembayaran';
    case 'PAYMENT_REVIEW':
      return 'Bukti sedang diperiksa';
    case 'APPROVED':
      return 'Disetujui, siap diterbitkan';
    case 'REJECTED':
      return 'Ditolak, perlu bukti baru';
    case 'PUBLISHED':
      return 'Sudah diterbitkan';
    case 'EXPIRED':
      return 'Kedaluwarsa';
  }
}

export function revenueEligible(order: Pick<Order, 'status' | 'approvedAt'>): boolean {
  return Boolean(order.approvedAt) && ['APPROVED', 'PUBLISHED', 'EXPIRED'].includes(order.status);
}

export function hasActivePublication(publication: Pick<Publication, 'active' | 'expiresAt'>, now = new Date()): boolean {
  return publication.active && !isExpired(publication.expiresAt, now);
}
