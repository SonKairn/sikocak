import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { BIRTHDAY_FIELDS, DAY_MS, DEFAULT_WHATSAPP_LOCAL } from '@/lib/constants';
import { hashPublicToken, makePublicToken } from '@/lib/tokens';
import { computeExpiry } from '@/lib/order-machine';
import type { Order, Publication } from '@/lib/types';
import { installStarterContent } from '@/server/seed';
import { MockStore } from '@/server/store/mock';
import { SERVER_TIME } from '@/server/store/types';

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

function freshStore(): MockStore {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gm-test-'));
  dirs.push(dir);
  return new MockStore(path.join(dir, 'db.json'));
}

function newOrder(id = 'order-key-1'): Order {
  const marker = SERVER_TIME as unknown as string;
  return {
    id,
    orderId: 'GM-261231-TEST01',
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
    fields: BIRTHDAY_FIELDS,
    customData: {
      recipientName: 'Nara',
      senderName: 'Raka',
      message: 'Selamat ulang tahun!',
      specialDate: '2026-12-31',
      photos: ['https://res.cloudinary.com/demo/image/upload/a.jpg'],
      hiddenNote: '',
      voiceNote: '',
      music: 'paper-waltz',
    },
    createdAt: marker,
    updatedAt: marker,
    history: [{ status: 'PENDING', at: marker }],
  };
}

function publication(order: Order, token: string, now = new Date()): Publication {
  const marker = SERVER_TIME as unknown as string;
  return {
    id: hashPublicToken(token),
    tokenHash: hashPublicToken(token),
    orderId: order.orderId,
    orderDocId: order.id,
    templateId: order.templateId,
    templateVersion: order.templateVersion,
    templateName: order.templateName,
    templateCover: order.templateCover,
    fields: order.fields,
    customData: order.customData,
    createdAt: marker,
    expiresAt: computeExpiry(now, order.durationDays).toISOString(),
    active: true,
    extendedDays: 0,
    extensionHistory: [],
  };
}

describe('starter content', () => {
  it('is already present in mock mode and reinstall is idempotent', async () => {
    const store = freshStore();
    expect((await store.list('moments')).length).toBe(7);
    expect((await store.list('packages')).length).toBe(3);
    expect((await store.list('templates')).length).toBe(0);
    expect((await store.list('templateVersions')).length).toBe(0);
    const settings = await store.get('settings', 'global');
    expect(settings?.adminWhatsapp).toBe('083159696918');
    expect(settings?.qrisImageUrl).toBe('');
    expect(settings?.testimonials).toEqual([]);
    const again = await installStarterContent(store);
    expect(again.installed).toBe(0);
    expect(again.skipped).toBeGreaterThan(0);
    expect((await store.list('moments')).length).toBe(7);
    expect((await store.list('templates')).length).toBe(0);
    expect((await store.list('templateVersions')).length).toBe(0);
  });

  it('lets an admin-added template and its uploaded HTML version be stored', async () => {
    const store = freshStore();
    const now = new Date().toISOString();
    await store.set('templates', {
      id: 'tpl-ulang-tahun',
      slug: 'ulang-tahun',
      momentId: 'birthday',
      name: { id: 'Contoh', en: 'Sample' },
      description: { id: 'Contoh', en: 'Sample' },
      coverImage: '/images/celebration.jpg',
      features: [],
      fields: BIRTHDAY_FIELDS,
      active: true,
      order: 1,
      latestVersion: null,
      createdAt: now,
      updatedAt: now,
    });
    await store.set('templateVersions', {
      id: 'tpl-ulang-tahun-v1',
      templateId: 'tpl-ulang-tahun',
      version: 1,
      html: '<!doctype html><html><body><script>postMessage({type:"gutta:resize",height:720},"*")</script></body></html>',
      fileName: 'ulang-tahun.html',
      size: 112,
      checksum: 'a'.repeat(64),
      createdAt: now,
      uploadedBy: 'admin@guttamoments.local',
    });
    const list = await store.list('templates');
    expect(list).toHaveLength(1);
    const version = await store.get('templateVersions', 'tpl-ulang-tahun-v1');
    expect(version?.html).toContain('gutta:resize');
  });
});

describe('order, approval, publication, expiry and extension flow', () => {
  it('walks through the full flow and prevents duplicate approval and publication', async () => {
    const store = freshStore();
    const marker = SERVER_TIME as unknown as string;
    const created = await store.createOrder(newOrder());
    expect(created.status).toBe('PENDING');
    expect(created.createdAt).not.toBe(SERVER_TIME);
    await expect(store.createOrder(newOrder())).rejects.toThrow(/ORDER_EXISTS/);

    // Customer starts payment (only PENDING -> WAITING_PAYMENT).
    const waiting = await store.updateOrderAtomic(created.id, ['PENDING'], { status: 'WAITING_PAYMENT', waitingAt: marker }, { status: 'WAITING_PAYMENT', at: marker });
    expect(waiting.status).toBe('WAITING_PAYMENT');
    await expect(store.updateOrderAtomic(created.id, ['PENDING'], { status: 'WAITING_PAYMENT' }, { status: 'WAITING_PAYMENT', at: marker })).rejects.toThrow(/STATUS_CONFLICT/);

    // No direct approval from waiting.
    await expect(store.updateOrderAtomic(created.id, ['PAYMENT_REVIEW'], { status: 'APPROVED', approvedAt: marker }, { status: 'APPROVED', at: marker })).rejects.toThrow(/STATUS_CONFLICT/);

    // Admin receives proof, then approves.
    const review = await store.updateOrderAtomic(created.id, ['WAITING_PAYMENT'], { status: 'PAYMENT_REVIEW', proofAt: marker }, { status: 'PAYMENT_REVIEW', at: marker });
    expect(review.status).toBe('PAYMENT_REVIEW');
    expect(review.proofAt).toBeTruthy();
    await expect(store.publishOrderAtomic(review, publication(review, 'x'.repeat(43)), 'x'.repeat(43))).rejects.toThrow(/STATUS_CONFLICT/);

    const approved = await store.updateOrderAtomic(created.id, ['PAYMENT_REVIEW'], { status: 'APPROVED', approvedAt: marker }, { status: 'APPROVED', at: marker });
    expect(approved.status).toBe('APPROVED');
    expect(approved.approvedAt).toBeTruthy();
    // Duplicate approval (trying the same action again with the review-only guard).
    await expect(store.updateOrderAtomic(created.id, ['PAYMENT_REVIEW'], { status: 'APPROVED', approvedAt: marker }, { status: 'APPROVED', at: marker })).rejects.toThrow(/STATUS_CONFLICT/);

    // Publish once.
    const token = makePublicToken();
    const pub = publication(approved, token);
    const published = await store.publishOrderAtomic(approved, pub, token);
    expect(published.status).toBe('PUBLISHED');
    expect(published.publicToken).toBe(token);
    expect(published.publicationId).toBe(hashPublicToken(token));
    expect(published.publishedAt).toBeTruthy();
    expect(await store.get('published', hashPublicToken(token))).not.toBeNull();
    expect((await store.list('published')).length).toBe(1);

    // Duplicate publication is blocked both by the order guard and the publication id.
    await expect(store.publishOrderAtomic(published, publication(published, makePublicToken()), token)).rejects.toThrow(/STATUS_CONFLICT/);
    await expect(store.publishOrderAtomic(approved, pub, token)).rejects.toThrow(/STATUS_CONFLICT/);
    expect((await store.list('published')).length).toBe(1);

    // History records the real transitions.
    const stored = await store.get('orders', created.id);
    expect(stored?.history.map((h) => h.status)).toEqual(['PENDING', 'WAITING_PAYMENT', 'PAYMENT_REVIEW', 'APPROVED', 'PUBLISHED']);
  });

  it('expires due publications and lets an admin extend the old link', async () => {
    const store = freshStore();
    const marker = SERVER_TIME as unknown as string;
    const now = new Date();
    let order = await store.createOrder(newOrder('order-key-2'));
    for (const [allowed, patch, status] of [
      [['PENDING'], { status: 'WAITING_PAYMENT' }, 'WAITING_PAYMENT'],
      [['WAITING_PAYMENT'], { status: 'PAYMENT_REVIEW' }, 'PAYMENT_REVIEW'],
      [['PAYMENT_REVIEW'], { status: 'APPROVED', approvedAt: marker }, 'APPROVED'],
    ] as const) {
      order = await store.updateOrderAtomic(order.id, [...allowed], patch as never, { status: status as never, at: marker });
    }
    const token = makePublicToken();
    const pub = publication(order, token, now);
    order = await store.publishOrderAtomic(order, pub, token);
    const originalExpiry = (await store.get('published', pub.id))!.expiresAt;

    // Nothing expires early.
    expect(await store.expireDue(new Date(now.getTime() + 1000))).toBe(0);
    expect((await store.get('orders', order.id))?.status).toBe('PUBLISHED');

    // Three days later the publication is expired and inactive.
    const afterExpiry = new Date(now.getTime() + 3 * DAY_MS + 1000);
    expect(await store.expireDue(afterExpiry)).toBe(1);
    expect((await store.get('published', pub.id))?.active).toBe(false);
    expect((await store.get('orders', order.id))?.status).toBe('EXPIRED');
    expect(await store.expireDue(afterExpiry)).toBe(0);

    // Extending reactivates the same publication and recalculates expiry.
    const extended = await store.extendPublicationAtomic(order.id, 2, 'customer request');
    expect(extended.active).toBe(true);
    expect(extended.extendedDays).toBe(2);
    expect(new Date(extended.expiresAt).getTime()).toBeGreaterThan(new Date(originalExpiry).getTime());
    const afterExtend = await store.get('orders', order.id);
    expect(afterExtend?.status).toBe('PUBLISHED');
    expect(afterExtend?.expiredAt).toBeUndefined();
    expect(afterExtend?.history.at(-1)?.status).toBe('PUBLISHED');
  });

  it('stores the server marker as a real timestamp in mock mode', async () => {
    const store = freshStore();
    const order = await store.createOrder(newOrder('order-key-3'));
    expect(Number.isNaN(Date.parse(order.createdAt))).toBe(false);
    const pub = publication(order, makePublicToken());
    await store.publishOrderAtomic(
      await store.updateOrderAtomic(order.id, ['PENDING'], { status: 'PAYMENT_REVIEW' }, { status: 'PAYMENT_REVIEW', at: SERVER_TIME as unknown as string }),
      pub,
      'token',
    ).catch(() => null);
    // The above order was not APPROVED, so no publication may have been created.
    expect(await store.get('published', pub.id)).toBeNull();
  });
});

void DEFAULT_WHATSAPP_LOCAL;
