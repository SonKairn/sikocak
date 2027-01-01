'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/auth';
import { getLocale } from '@/lib/locale-server';
import { t, type TranslationKey } from '@/lib/i18n';
import {
  DEFAULT_MUSIC,
  SEED_SETTINGS,
  MAX_TEMPLATE_BYTES,
  type UploadPurpose,
} from '@/lib/constants';
import { AppError, ConflictError, NotFoundError, SetupError } from '@/lib/errors';
import { displayWhatsapp, isValidIndonesianWhatsapp, mediaUrlOk, validatePackageNumbers } from '@/lib/format';
import { adminTransitionError, computeExpiry } from '@/lib/order-machine';
import { hashPublicToken, makePublicToken } from '@/lib/tokens';
import {
  extensionInputSchema,
  localizedLines,
  momentInputSchema,
  packageInputSchema,
  settingsInputSchema,
  templateInputSchema,
  testimonialInputSchema,
  validateTemplateHtml,
  type MomentInput,
  type PackageInput,
  type TemplateInput,
  type TestimonialInput,
} from '@/lib/validation';
import type { Moment, Order, OrderStatusEvent, Package, Publication, Settings, Template, TemplateVersion } from '@/lib/types';
import { normalizeWhatsapp } from '@/lib/format';
import { deleteMediaItem, listMedia } from '@/server/cloudinary';
import { getSettings, sortByOrder } from '@/server/data';
import { installStarterContent } from '@/server/seed';
import { getStore } from '@/server/store';
import { DELETE_FIELD, SERVER_TIME, type OrderPatch } from '@/server/store/types';

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'item';
}

async function guard(): Promise<{ locale: 'id' | 'en'; email: string } | null> {
  const session = await getAdminSession();
  if (!session) return null;
  const locale = await getLocale();
  return { locale, email: session.email };
}

function fail(locale: 'id' | 'en', key: TranslationKey): { ok: false; error: string } {
  return { ok: false, error: t(locale, key) };
}

function errorResult(locale: 'id' | 'en', error: unknown): { ok: false; error: string } {
  if (error instanceof SetupError) {
    return { ok: false, error: (locale === 'id' ? 'Layanan belum terhubung: ' : 'Services are not connected: ') + error.missing.join(', ') };
  }
  if (error instanceof ConflictError) {
    if (error.message === 'STATUS_CONFLICT') return { ok: false, error: t(locale, 'admin.orders.noAction') };
    return { ok: false, error: t(locale, 'common.error') };
  }
  if (error instanceof AppError) return { ok: false, error: error.message };
  console.error('Admin action failed:', error);
  return { ok: false, error: t(locale, 'common.error') };
}

const REVALIDATE = ['/admin', '/admin/orders', '/admin/payments', '/admin/published', '/admin/overview'];

function revalidatePublic() {
  revalidatePath('/');
  revalidatePath('/moments');
  revalidatePath('/admin', 'layout');
}

// ---------------------------------------------------------------------------
// Starter content
// ---------------------------------------------------------------------------
export async function installSeedAction(): Promise<ActionResult<{ installed: number; skipped: number }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  try {
    const result = await installStarterContent(getStore());
    revalidatePublic();
    for (const p of REVALIDATE) revalidatePath(p);
    return {
      ok: true,
      message: result.installed > 0 ? t(auth.locale, 'admin.overview.seedDone') : t(auth.locale, 'admin.overview.seedAlready'),
      data: result,
    };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

// ---------------------------------------------------------------------------
// Packages
// ---------------------------------------------------------------------------
export async function savePackage(input: PackageInput): Promise<ActionResult<{ id: string }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  const parsed = packageInputSchema.safeParse(input);
  if (!parsed.success) return fail(auth.locale, 'common.error');
  const numberError = validatePackageNumbers(parsed.data.durationDays, parsed.data.price);
  if (numberError) {
    return { ok: false, error: auth.locale === 'id' ? 'Masa aktif harus 1–7 hari dan harga maksimal Rp10.000.' : 'Duration must be 1–7 days and the price at most Rp10.000.' };
  }
  try {
    const store = getStore();
    const existing = await store.list('packages');
    if (parsed.data.id) {
      const current = existing.find((p) => p.id === parsed.data.id);
      if (!current) return fail(auth.locale, 'common.error');
      const next: Package = {
        ...current,
        name: parsed.data.name,
        durationDays: parsed.data.durationDays,
        price: parsed.data.price,
        features: parsed.data.features,
        active: parsed.data.active,
        order: parsed.data.order ?? current.order,
        updatedAt: new Date().toISOString(),
      };
      await store.set('packages', next);
      revalidatePublic();
      for (const p of REVALIDATE) revalidatePath(p);
      return { ok: true, message: t(auth.locale, 'common.saved'), data: { id: next.id } };
    }
    const id = `pkg-${slugify(parsed.data.name.en)}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();
    const next: Package = {
      id,
      name: parsed.data.name,
      durationDays: parsed.data.durationDays,
      price: parsed.data.price,
      features: parsed.data.features,
      active: parsed.data.active,
      order: parsed.data.order ?? existing.length + 1,
      createdAt: now,
      updatedAt: now,
    };
    await store.set('packages', next);
    revalidatePublic();
    for (const p of REVALIDATE) revalidatePath(p);
    return { ok: true, message: t(auth.locale, 'common.saved'), data: { id } };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

// ---------------------------------------------------------------------------
// Moments
// ---------------------------------------------------------------------------
export async function saveMoment(input: MomentInput): Promise<ActionResult<{ id: string }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  const parsed = momentInputSchema.safeParse(input);
  if (!parsed.success) return fail(auth.locale, 'common.error');
  const d = parsed.data;
  if (!mediaUrlOk(d.coverImage)) return { ok: false, error: auth.locale === 'id' ? 'URL sampul harus berupa link HTTPS atau path lokal.' : 'The cover URL must be an HTTPS link or a local path.' };
  try {
    const store = getStore();
    const existing = await store.list('moments');
    const current = d.id ? existing.find((m) => m.id === d.id) : undefined;
    if (d.id && !current) return fail(auth.locale, 'common.error');
    const duplicate = existing.find((m) => m.slug === d.slug && m.id !== current?.id);
    if (duplicate) return { ok: false, error: auth.locale === 'id' ? 'Slug sudah dipakai momen lain.' : 'That slug is already used by another moment.' };
    const now = new Date().toISOString();
    const next: Moment = {
      id: current?.id || `moment-${slugify(d.slug)}-${crypto.randomBytes(2).toString('hex')}`,
      slug: d.slug,
      name: d.name,
      tagline: d.tagline,
      description: d.description,
      coverImage: d.coverImage,
      accent: d.accent,
      icon: d.icon,
      active: d.active,
      order: d.order,
      createdAt: current?.createdAt || now,
      updatedAt: now,
    };
    await store.set('moments', next);
    revalidatePublic();
    return { ok: true, message: t(auth.locale, 'common.saved'), data: { id: next.id } };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------
export async function saveTemplate(input: TemplateInput): Promise<ActionResult<{ id: string; created: boolean }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  const parsed = templateInputSchema.safeParse(input);
  if (!parsed.success) return fail(auth.locale, 'common.error');
  const d = parsed.data;
  const keys = d.fields.map((f) => f.key);
  if (new Set(keys).size !== keys.length) {
    return { ok: false, error: auth.locale === 'id' ? 'Kunci field tidak boleh sama.' : 'Field keys must be unique.' };
  }
  if (!mediaUrlOk(d.coverImage)) return { ok: false, error: auth.locale === 'id' ? 'URL sampul tidak valid.' : 'Invalid cover URL.' };
  if (d.price < 0) return { ok: false, error: auth.locale === 'id' ? 'Harga template tidak boleh negatif.' : 'The template price cannot be negative.' };
  try {
    const store = getStore();
    const [existing, moments] = await Promise.all([store.list('templates'), store.list('moments')]);
    if (!moments.some((m) => m.id === d.momentId)) return fail(auth.locale, 'common.error');
    const current = d.id ? existing.find((x) => x.id === d.id) : undefined;
    if (d.id && !current) return fail(auth.locale, 'common.error');
    const duplicate = existing.find((x) => x.momentId === d.momentId && x.slug === d.slug && x.id !== current?.id);
    if (duplicate) return { ok: false, error: auth.locale === 'id' ? 'Slug sudah dipakai template lain di momen ini.' : 'That slug is already used by another template in this moment.' };
    const now = new Date().toISOString();
    const created = !current;
    const next: Template = {
      id: current?.id || `tpl-${slugify(d.slug)}-${crypto.randomBytes(2).toString('hex')}`,
      slug: d.slug,
      momentId: d.momentId,
      name: d.name,
      description: d.description,
      coverImage: d.coverImage,
      features: d.features,
      fields: d.fields,
      price: d.price,
      active: d.active,
      order: d.order,
      latestVersion: current?.latestVersion || null,
      createdAt: current?.createdAt || now,
      updatedAt: now,
    };
    await store.set('templates', next);
    revalidatePublic();
    return {
      ok: true,
      message: created ? t(auth.locale, 'admin.templates.newSaved') : t(auth.locale, 'common.saved'),
      data: { id: next.id, created },
    };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

export async function uploadTemplateVersion(templateId: string, formData: FormData): Promise<ActionResult<{ versionId: string; version: number }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  try {
    const store = getStore();
    const template = await store.get('templates', templateId);
    if (!template) return fail(auth.locale, 'common.error');
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return { ok: false, error: auth.locale === 'id' ? 'Pilih satu file .html terlebih dahulu.' : 'Choose one .html file first.' };
    }
    if (file.size > MAX_TEMPLATE_BYTES) {
      return { ok: false, error: auth.locale === 'id' ? 'File terlalu besar. Batasnya 700 KB.' : 'The file is too large. The limit is 700 KB.' };
    }
    const html = await file.text();
    const check = validateTemplateHtml(file.name, file.type, file.size, html);
    if (!check.ok) {
      const messages: Record<string, { id: string; en: string }> = {
        TEMPLATE_TYPE: { id: 'Hanya file .html atau .htm yang diterima. File .py tidak dapat berjalan di Vercel; ekspor dulu menjadi HTML.', en: 'Only .html or .htm files are accepted. .py files cannot run on Vercel; export to HTML first.' },
        TEMPLATE_TOO_LARGE: { id: 'File terlalu besar. Batasnya 700 KB.', en: 'The file is too large. The limit is 700 KB.' },
        TEMPLATE_EMPTY: { id: 'File kosong.', en: 'The file is empty.' },
        TEMPLATE_NOT_HTML: { id: 'File harus berisi dokumen HTML lengkap (<html>…</html>).', en: 'The file must be a complete HTML document (<html>…</html>).' },
        TEMPLATE_NO_SCRIPT: { id: 'Template harus memiliki <script> untuk interaksi.', en: 'The template needs a <script> for its interactions.' },
        TEMPLATE_EXTERNAL_SCRIPT: { id: 'Script eksternal tidak diizinkan. File harus mandiri (self-contained).', en: 'External scripts are not allowed. The file must be self-contained.' },
        TEMPLATE_EXTERNAL_STYLE: { id: 'Stylesheet eksternal tidak diizinkan. Semua CSS harus ada di dalam file.', en: 'External stylesheets are not allowed. All CSS must be inside the file.' },
        TEMPLATE_EMBED: { id: 'Iframe di dalam template tidak diizinkan.', en: 'Iframes inside the template are not allowed.' },
      };
      const m = messages[check.error || ''] || { id: 'File template tidak valid.', en: 'Invalid template file.' };
      return { ok: false, error: m[auth.locale] };
    }
    const versions = (await store.list('templateVersions')).filter((v) => v.templateId === templateId);
    const nextNumber = Math.max(0, ...versions.map((v) => v.version)) + 1;
    const versionId = `${templateId}-v${nextNumber}`;
    const marker = SERVER_TIME as unknown as string;
    const version: TemplateVersion = {
      id: versionId,
      templateId,
      version: nextNumber,
      html,
      fileName: file.name,
      size: Buffer.byteLength(html, 'utf8'),
      checksum: crypto.createHash('sha256').update(html).digest('hex'),
      createdAt: marker,
      uploadedBy: auth.email,
    };
    await store.set('templateVersions', version);
    await store.set('templates', { ...template, latestVersion: versionId, updatedAt: new Date().toISOString() });
    revalidatePublic();
    revalidatePath(`/admin/templates/${templateId}`);
    return { ok: true, message: t(auth.locale, 'admin.templates.uploaded'), data: { versionId, version: nextNumber } };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

// ---------------------------------------------------------------------------
// Orders, payment verification, publication and extension
// ---------------------------------------------------------------------------
async function refreshOrderViews(accessKey?: string) {
  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  revalidatePath('/admin/payments');
  revalidatePath('/admin/published');
  if (accessKey) revalidatePath(`/admin/orders/${accessKey}`);
}

export async function updateOrderAction(
  accessKey: string,
  action: 'waiting' | 'review' | 'approve' | 'reject' | 'publish',
  reason?: string,
): Promise<ActionResult<{ status?: string; token?: string }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  try {
    const store = getStore();
    const order = await store.get('orders', accessKey);
    if (!order) return fail(auth.locale, 'admin.orders.empty');
    const transitionError = adminTransitionError(order.status, action);
    if (transitionError) {
      if (order.status === 'APPROVED' && action === 'approve') return { ok: false, error: auth.locale === 'id' ? 'Order ini sudah disetujui. Persetujuan ganda dicegah.' : 'This order is already approved. Duplicate approval is blocked.' };
      if ((order.status === 'PUBLISHED' || order.status === 'EXPIRED') && action === 'publish') return { ok: false, error: auth.locale === 'id' ? 'Order ini sudah pernah diterbitkan. Penerbitan ganda dicegah.' : 'This order was already published. Duplicate publication is blocked.' };
      return { ok: false, error: auth.locale === 'id' ? 'Status order tidak mengizinkan tindakan ini. Muat ulang halaman.' : 'The order status does not allow this action. Reload the page.' };
    }
    const marker = SERVER_TIME as unknown as string;
    const now = new Date();
    let patch: OrderPatch;
    let event: OrderStatusEvent;
    let message = t(auth.locale, 'common.saved');
    let token: string | undefined;

    if (action === 'waiting') {
      patch = { status: 'WAITING_PAYMENT', waitingAt: marker };
      event = { status: 'WAITING_PAYMENT', at: marker, note: 'Marked by admin' };
    } else if (action === 'review') {
      patch = { status: 'PAYMENT_REVIEW', proofAt: marker, rejectionReason: DELETE_FIELD as unknown as string };
      event = { status: 'PAYMENT_REVIEW', at: marker, note: 'Payment proof received' };
      message = t(auth.locale, 'admin.orders.reviewDone');
    } else if (action === 'approve') {
      patch = { status: 'APPROVED', approvedAt: marker };
      event = { status: 'APPROVED', at: marker, note: `Approved by ${auth.email}` };
      message = t(auth.locale, 'admin.orders.approved');
    } else if (action === 'reject') {
      const clean = (reason || '').trim();
      if (clean.length < 3 || clean.length > 300) {
        return { ok: false, error: auth.locale === 'id' ? 'Tulis alasan penolakan (3–300 karakter) agar pelanggan memahaminya.' : 'Write a rejection reason (3–300 characters) so the customer understands.' };
      }
      patch = { status: 'REJECTED', rejectedAt: marker, rejectionReason: clean };
      event = { status: 'REJECTED', at: marker, note: clean };
      message = t(auth.locale, 'admin.orders.rejectedDone');
    } else {
      // publish: only APPROVED reaches this branch (checked above)
      if (order.publicToken || order.publicationId) {
        return { ok: false, error: auth.locale === 'id' ? 'Order ini sudah memiliki publikasi. Penerbitan ganda dicegah.' : 'This order already has a publication. Duplicate publication is blocked.' };
      }
      token = makePublicToken();
      const tokenHash = hashPublicToken(token);
      const expiresAt = computeExpiry(now, order.durationDays).toISOString();
      const publication: Publication = {
        id: tokenHash,
        tokenHash,
        orderId: order.orderId,
        orderDocId: order.id,
        templateId: order.templateId,
        templateVersion: order.templateVersion,
        templateName: order.templateName,
        templateCover: order.templateCover,
        fields: order.fields,
        customData: order.customData,
        createdAt: marker,
        expiresAt,
        active: true,
        extendedDays: 0,
        extensionHistory: [],
      };
      const published = await store.publishOrderAtomic(order, publication, token);
      message = t(auth.locale, 'admin.orders.published');
      await refreshOrderViews(accessKey);
      revalidatePath(`/order/${accessKey}`);
      return { ok: true, message, data: { status: published.status, token } };
    }

    const updated = await store.updateOrderAtomic(accessKey, [order.status], patch, event);
    await refreshOrderViews(accessKey);
    revalidatePath(`/order/${accessKey}`);
    return { ok: true, message, data: { status: updated.status } };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

export async function saveProofReference(accessKey: string, note: string): Promise<ActionResult> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  try {
    const store = getStore();
    const order = await store.get('orders', accessKey);
    if (!order) return fail(auth.locale, 'admin.orders.empty');
    const clean = String(note || '').trim().slice(0, 500);
    await store.set('orders', { ...order, paymentProofRef: clean, updatedAt: new Date().toISOString() });
    await refreshOrderViews(accessKey);
    return { ok: true, message: t(auth.locale, 'common.saved') };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

export async function extendGreetingAction(input: { accessKey: string; days: number; note?: string }): Promise<ActionResult<{ expiresAt: string }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  const parsed = extensionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: auth.locale === 'id' ? 'Jumlah hari harus antara 1 dan 365.' : 'Days must be between 1 and 365.' };
  }
  try {
    const store = getStore();
    const updated = await store.extendPublicationAtomic(parsed.data.accessKey, parsed.data.days, parsed.data.note);
    await refreshOrderViews(parsed.data.accessKey);
    revalidatePath(`/order/${parsed.data.accessKey}`);
    revalidatePath(`/g/${parsed.data.accessKey}`);
    return { ok: true, message: t(auth.locale, 'admin.published.extended'), data: { expiresAt: updated.expiresAt } };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
export async function saveSettingsAction(input: {
  adminWhatsapp: string;
  qrisImageUrl: string;
  launchNoteId: string;
  launchNoteEn: string;
  musicOptions: { id: string; nameId: string; nameEn: string; url: string; license: string }[];
}): Promise<ActionResult> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  const parsed = settingsInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: auth.locale === 'id' ? 'Periksa kembali isian pengaturan.' : 'Check the settings fields again.' };
  }
  const d = parsed.data;
  if (!isValidIndonesianWhatsapp(d.adminWhatsapp)) {
    return { ok: false, error: auth.locale === 'id' ? 'Nomor WhatsApp admin tidak valid. Contoh: 083159696918.' : 'The admin WhatsApp number is not valid. Example: 083159696918.' };
  }
  if (d.qrisImageUrl && !/^https:\/\//i.test(d.qrisImageUrl)) {
    return { ok: false, error: auth.locale === 'id' ? 'URL QRIS harus dimulai dengan https://.' : 'The QRIS URL must start with https://.' };
  }
  if (d.musicOptions.some((m) => !mediaUrlOk(m.url))) {
    return { ok: false, error: auth.locale === 'id' ? 'URL musik harus HTTPS atau path lokal yang valid.' : 'Music URLs must be HTTPS or a valid local path.' };
  }
  try {
    const store = getStore();
    const current = await getSettings(store);
    const musicOptions = d.musicOptions.length
      ? d.musicOptions.map((m) => ({ id: slugify(m.id || m.nameEn), name: { id: m.nameId, en: m.nameEn }, url: m.url, license: m.license }))
      : DEFAULT_MUSIC;
    const next: Settings = {
      id: 'global',
      adminWhatsapp: displayWhatsapp(normalizeWhatsapp(d.adminWhatsapp)),
      qrisImageUrl: d.qrisImageUrl.trim(),
      launchNote: { id: d.launchNoteId, en: d.launchNoteEn },
      musicOptions,
      testimonials: current.testimonials,
      updatedAt: new Date().toISOString(),
    };
    await store.set('settings', next);
    revalidatePublic();
    revalidatePath('/admin/settings');
    return { ok: true, message: t(auth.locale, 'common.saved') };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

export async function addTestimonialAction(input: TestimonialInput): Promise<ActionResult> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  const parsed = testimonialInputSchema.safeParse(input);
  if (!parsed.success) return fail(auth.locale, 'common.error');
  try {
    const store = getStore();
    const current = await getSettings(store);
    const next: Settings = {
      ...current,
      testimonials: [
        ...current.testimonials,
        {
          id: `testimonial-${crypto.randomBytes(4).toString('hex')}`,
          quote: { id: parsed.data.quoteId, en: parsed.data.quoteEn },
          author: parsed.data.author,
          role: { id: parsed.data.roleId, en: parsed.data.roleEn },
          real: true,
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    await store.set('settings', next);
    revalidatePublic();
    revalidatePath('/admin/settings');
    return { ok: true, message: t(auth.locale, 'common.saved') };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  try {
    const store = getStore();
    const current = await getSettings(store);
    await store.set('settings', { ...current, testimonials: current.testimonials.filter((x) => x.id !== id), updatedAt: new Date().toISOString() });
    revalidatePublic();
    revalidatePath('/admin/settings');
    return { ok: true, message: t(auth.locale, 'common.saved') };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

// ---------------------------------------------------------------------------
// Media library
// ---------------------------------------------------------------------------
export async function deleteMediaAction(item: { source: 'cloudinary' | 'local'; publicId: string; resourceType: string }): Promise<ActionResult> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  try {
    await deleteMediaItem(item);
    revalidatePath('/admin/media');
    return { ok: true, message: t(auth.locale, 'common.saved') };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

export async function refreshMediaAction(): Promise<ActionResult<{ count: number }>> {
  const auth = await guard();
  if (!auth) return { ok: false, error: 'UNAUTHORIZED' };
  try {
    const items = await listMedia();
    return { ok: true, data: { count: items.length } };
  } catch (error) {
    return errorResult(auth.locale, error);
  }
}

void sortByOrder;
void SEED_SETTINGS;
void (null as unknown as UploadPurpose);
