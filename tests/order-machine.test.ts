import { describe, expect, it } from 'vitest';
import { DAY_MS } from '@/lib/constants';
import {
  displayWhatsapp,
  formatIDR,
  isValidIndonesianWhatsapp,
  normalizeWhatsapp,
  paymentMessage,
  waLink,
} from '@/lib/format';
import {
  adminTransitionError,
  canAdminTransition,
  canCustomerStartPayment,
  computeExpiry,
  extendExpiry,
  isExpired,
  revenueEligible,
} from '@/lib/order-machine';
import { validatePackageNumbers } from '@/lib/format';
import type { Order } from '@/lib/types';

function order(overrides: Partial<Order> = {}): Order {
  return {
    id: 'access-key',
    orderId: 'GM-261231-ABC123',
    customer: { name: 'Raka', whatsapp: '6281234567890' },
    templateId: 'surat-untuk-nama',
    templateSlug: 'surat-untuk-nama',
    templateName: { id: 'Surat untuk Nara', en: 'A Letter for Nara' },
    templateVersion: 'versi-1',
    templateCover: '/images/celebration.jpg',
    packageId: 'standard',
    packageName: { id: 'Standard', en: 'Standard' },
    durationDays: 3,
    amount: 6000,
    status: 'PENDING',
    fields: [],
    customData: { recipientName: 'Nara', senderName: 'Raka' },
    createdAt: '2026-12-31T00:00:00.000Z',
    updatedAt: '2026-12-31T00:00:00.000Z',
    history: [],
    ...overrides,
  };
}

describe('package limits', () => {
  it('accepts the three seeded price and duration points', () => {
    expect(validatePackageNumbers(1, 3000)).toBeNull();
    expect(validatePackageNumbers(3, 6000)).toBeNull();
    expect(validatePackageNumbers(7, 10000)).toBeNull();
  });
  it('rejects durations outside 1-7 days', () => {
    expect(validatePackageNumbers(0, 3000)).toContain('duration');
    expect(validatePackageNumbers(8, 3000)).toContain('duration');
    expect(validatePackageNumbers(2.5, 3000)).toContain('duration');
  });
  it('rejects prices above Rp10.000 or below zero', () => {
    expect(validatePackageNumbers(3, 10001)).toContain('price');
    expect(validatePackageNumbers(3, -1)).toContain('price');
    expect(validatePackageNumbers(3, 2500.5)).toContain('price');
  });
});

describe('order state machine', () => {
  it('allows only the intended admin transitions', () => {
    expect(canAdminTransition('PENDING', 'review')).toBe(true);
    expect(canAdminTransition('WAITING_PAYMENT', 'review')).toBe(true);
    expect(canAdminTransition('REJECTED', 'review')).toBe(true);
    expect(canAdminTransition('PAYMENT_REVIEW', 'approve')).toBe(true);
    expect(canAdminTransition('APPROVED', 'publish')).toBe(true);
    expect(canAdminTransition('PENDING', 'approve')).toBe(false);
    expect(canAdminTransition('PENDING', 'publish')).toBe(false);
    expect(canAdminTransition('REJECTED', 'publish')).toBe(false);
    expect(canAdminTransition('EXPIRED', 'approve')).toBe(false);
  });

  it('blocks duplicate approval and duplicate publication', () => {
    expect(canAdminTransition('APPROVED', 'approve')).toBe(false);
    expect(adminTransitionError('APPROVED', 'approve')).toMatch(/ganda|duplicate/i);
    expect(canAdminTransition('PUBLISHED', 'publish')).toBe(false);
    expect(canAdminTransition('EXPIRED', 'publish')).toBe(false);
    expect(adminTransitionError('PUBLISHED', 'publish')).toMatch(/ganda|duplicate/i);
  });

  it('never lets a customer move an order to PAID-like states', () => {
    expect(canCustomerStartPayment('PENDING')).toBe(true);
    expect(canCustomerStartPayment('WAITING_PAYMENT')).toBe(false);
    expect(canCustomerStartPayment('PAYMENT_REVIEW')).toBe(false);
    expect(canCustomerStartPayment('APPROVED')).toBe(false);
  });

  it('counts revenue only after admin approval, not after rejection', () => {
    expect(revenueEligible(order({ status: 'PENDING' }))).toBe(false);
    expect(revenueEligible(order({ status: 'PAYMENT_REVIEW', approvedAt: '2026-12-31T01:00:00.000Z' }))).toBe(false);
    expect(revenueEligible(order({ status: 'APPROVED', approvedAt: '2026-12-31T01:00:00.000Z' }))).toBe(true);
    expect(revenueEligible(order({ status: 'PUBLISHED', approvedAt: '2026-12-31T01:00:00.000Z' }))).toBe(true);
    expect(revenueEligible(order({ status: 'REJECTED' }))).toBe(false);
  });
});

describe('expiry', () => {
  const base = new Date('2026-12-31T10:00:00.000Z');
  it('computes expiry from publication time and package duration', () => {
    expect(computeExpiry(base, 1).getTime() - base.getTime()).toBe(DAY_MS);
    expect(computeExpiry(base, 7).getTime() - base.getTime()).toBe(7 * DAY_MS);
  });
  it('treats the exact expiry instant as expired and one millisecond before as active', () => {
    const expires = new Date(base.getTime() + 1000).toISOString();
    expect(isExpired(expires, new Date(base.getTime() + 999))).toBe(false);
    expect(isExpired(expires, new Date(base.getTime() + 1000))).toBe(true);
    expect(isExpired(expires, new Date(base.getTime() + 2000))).toBe(true);
  });
  it('extends from the current expiry when still active', () => {
    const expires = new Date(base.getTime() + 2 * DAY_MS).toISOString();
    const next = extendExpiry(expires, 3, base);
    expect(next.getTime()).toBe(base.getTime() + 5 * DAY_MS);
  });
  it('extends from now when the link has already expired', () => {
    const expires = new Date(base.getTime() - 5 * DAY_MS).toISOString();
    const next = extendExpiry(expires, 2, base);
    expect(next.getTime()).toBe(base.getTime() + 2 * DAY_MS);
  });
  it('rejects invalid extension day counts', () => {
    expect(() => extendExpiry(base.toISOString(), 0)).toThrow();
    expect(() => extendExpiry(base.toISOString(), 366)).toThrow();
    expect(() => extendExpiry(base.toISOString(), 1.5)).toThrow();
  });
});

describe('phone numbers and Indonesian formatting', () => {
  it('normalises local numbers to 628...', () => {
    expect(normalizeWhatsapp('083159696918')).toBe('6283159696918');
    expect(normalizeWhatsapp('+62 831-5969-6918')).toBe('6283159696918');
    expect(normalizeWhatsapp('83159696918')).toBe('6283159696918');
  });
  it('shows the seeded admin number in local format', () => {
    expect(displayWhatsapp('6283159696918')).toBe('083159696918');
  });
  it('validates Indonesian WhatsApp numbers', () => {
    expect(isValidIndonesianWhatsapp('0812 3456 7890')).toBe(true);
    expect(isValidIndonesianWhatsapp('083159696918')).toBe(true);
    expect(isValidIndonesianWhatsapp('12345')).toBe(false);
    expect(isValidIndonesianWhatsapp('0812')).toBe(false);
  });
  it('formats rupiah without decimals', () => {
    expect(formatIDR(3000)).toBe('Rp3.000');
    expect(formatIDR(10000)).toBe('Rp10.000');
  });
  it('builds a wa.me link to the admin number with the Order ID and total', () => {
    const link = waLink('083159696918', paymentMessage(order(), 'id'));
    expect(link.startsWith('https://wa.me/6283159696918?text=')).toBe(true);
    const decoded = decodeURIComponent(link.split('?text=')[1]);
    expect(decoded).toContain('GM-261231-ABC123');
    expect(decoded).toContain('Rp6.000');
    expect(decoded).toContain('Standard');
    const en = decodeURIComponent(waLink('083159696918', paymentMessage(order(), 'en')).split('?text=')[1]);
    expect(en).toContain('GM-261231-ABC123');
    expect(en).toContain('Package: Standard');
  });
});
