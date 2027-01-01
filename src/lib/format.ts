import {
  DEFAULT_WHATSAPP_LOCAL,
  MAX_DURATION_DAYS,
  MAX_PRICE_IDR,
  MIN_DURATION_DAYS,
  SITE_TIMEZONE,
} from './constants';
import type { Locale, Localized, Order, Package, Settings } from './types';

export function pick(value: Localized | undefined | null, locale: Locale): string {
  if (!value) return '';
  return value[locale] || value.id || value.en || '';
}

export function formatIDR(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString('id-ID')}`;
}

export function formatDate(iso: string | Date | null | undefined, locale: Locale, withTime = false): string {
  if (!iso) return '—';
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', {
    timeZone: SITE_TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date);
}

/** Normalise an Indonesian number to the 628... form used by wa.me. */
export function normalizeWhatsapp(input: string): string {
  let digits = String(input || '').replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  digits = digits.replace(/\D/g, '');
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function isValidIndonesianWhatsapp(input: string): boolean {
  const n = normalizeWhatsapp(input);
  return /^628\d{7,12}$/.test(n);
}

/** Display the owner's seeded number as 083159696918. */
export function displayWhatsapp(input: string): string {
  const n = normalizeWhatsapp(input);
  return n.startsWith('62') ? `0${n.slice(2)}` : input;
}

export function waLink(number: string, text: string): string {
  return `https://wa.me/${normalizeWhatsapp(number)}?text=${encodeURIComponent(text)}`;
}

export function paymentMessage(order: Order, locale: Locale): string {
  const pkg = pick(order.packageName, locale);
  if (locale === 'id') {
    return `Halo Admin Gutta Moments, saya sudah membuat pesanan dan ingin melanjutkan pembayaran.

Order ID: ${order.orderId}
Template: ${pick(order.templateName, 'id')}
Paket: ${pkg} (${order.durationDays} hari)
Total: ${formatIDR(order.amount)}
Penerima: ${order.customData.recipientName || '-'}

Saya akan mengirim bukti pembayaran QRIS di chat ini. Terima kasih.`;
  }
  return `Hello Gutta Moments Admin, I have created an order and would like to continue with payment.

Order ID: ${order.orderId}
Template: ${pick(order.templateName, 'en')}
Package: ${pkg} (${order.durationDays} days)
Total: ${formatIDR(order.amount)}
Recipient: ${order.customData.recipientName || '-'}

I will send my QRIS payment proof in this chat. Thank you.`;
}

export function deliveryMessage(order: Order, url: string, locale: Locale): string {
  const name = String(order.customData.recipientName || order.customer.name || '');
  if (locale === 'id') {
    return `Halo ${order.customer.name}, pembayaran untuk pesanan ${order.orderId} sudah kami verifikasi. 🎉

Greeting untuk ${name} sudah aktif dan siap dibagikan:
${url}

Link ini aktif selama ${order.durationDays} hari. Silakan buka di ponsel agar animasinya terasa paling indah.

Salam hangat,
Gutta Moments`;
  }
  return `Hello ${order.customer.name}, your payment for order ${order.orderId} has been verified. 🎉

The greeting for ${name} is now live and ready to share:
${url}

This link stays active for ${order.durationDays} days. Open it on a phone for the best experience.

Warm wishes,
Gutta Moments`;
}

export function publicGreetingUrl(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/$/, '')}/g/${token}`;
}

export function cheapestPackage(packages: Package[]): Package | null {
  const active = packages.filter((p) => p.active).sort((a, b) => a.price - b.price);
  return active[0] || null;
}

export function validatePackageNumbers(durationDays: number, price: number): string | null {
  if (!Number.isInteger(durationDays) || durationDays < MIN_DURATION_DAYS || durationDays > MAX_DURATION_DAYS) {
    return `duration:${MIN_DURATION_DAYS}-${MAX_DURATION_DAYS}`;
  }
  if (!Number.isInteger(price) || price < 0 || price > MAX_PRICE_IDR) {
    return `price:0-${MAX_PRICE_IDR}`;
  }
  return null;
}

/** Short, unique-looking, readable order ID: GM-YYMMDD-XXXXXX. */
export function makeOrderId(now = new Date(), randomPart: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SITE_TIMEZONE,
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replace(/-/g, '');
  return `GM-${parts}-${randomPart.toUpperCase()}`;
}

export function localPhoneHref(phone: string): string {
  return `tel:${normalizeWhatsapp(phone || DEFAULT_WHATSAPP_LOCAL)}`;
}

/** Price of a template in IDR. Missing or invalid values mean free (0). */
export function templatePriceOf(template: { price?: number } | null | undefined): number {
  const value = Number(template?.price || 0);
  return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
}

export function mediaUrlOk(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/api/media/local/')) return /^\/api\/media\/local\/[A-Za-z0-9._-]+$/.test(url);
  if (url.startsWith('/')) return true; // seeded bundled assets
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname));
  } catch {
    return false;
  }
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export function settingsOrDefault(settings: Partial<Settings> | null | undefined): Settings {
  return {
    id: 'global',
    adminWhatsapp: settings?.adminWhatsapp || DEFAULT_WHATSAPP_LOCAL,
    qrisImageUrl: settings?.qrisImageUrl || '',
    musicOptions: settings?.musicOptions || [],
    launchNote: settings?.launchNote || { id: '', en: '' },
    testimonials: settings?.testimonials || [],
    updatedAt: settings?.updatedAt || new Date(0).toISOString(),
  };
}
