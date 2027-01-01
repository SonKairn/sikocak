import { z } from 'zod';
import {
  MAX_DURATION_DAYS,
  MAX_PRICE_IDR,
  MAX_TEMPLATE_BYTES,
  MAX_TEMPLATE_PRICE_IDR,
  MIN_DURATION_DAYS,
  UPLOAD_RULES,
  type UploadPurpose,
} from './constants';
import { mediaUrlOk, validatePackageNumbers } from './format';
import type { CustomData, Localized, TemplateField } from './types';

const localizedSchema = z.object({
  id: z.string().trim().min(1).max(200),
  en: z.string().trim().min(1).max(200),
});

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and dashes.');

export const packageInputSchema = z
  .object({
    id: z.string().trim().min(2).max(40).regex(/^[a-z0-9-]+$/).optional(),
    name: localizedSchema,
    durationDays: z.number().int().min(MIN_DURATION_DAYS).max(MAX_DURATION_DAYS),
    price: z.number().int().min(0).max(MAX_PRICE_IDR),
    features: z.array(localizedSchema).max(12),
    active: z.boolean(),
    order: z.number().int().min(0).max(999).optional(),
  })
  .strict();

export const momentInputSchema = z
  .object({
    id: z.string().trim().min(2).max(60).optional(),
    slug: slugSchema,
    name: localizedSchema,
    tagline: localizedSchema,
    description: z.object({ id: z.string().trim().min(1).max(600), en: z.string().trim().min(1).max(600) }),
    coverImage: z.string().trim().min(1).max(500),
    accent: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/),
    icon: z.string().trim().min(1).max(30),
    active: z.boolean(),
    order: z.number().int().min(0).max(999),
  })
  .strict();

export const fieldSchema = z.object({
  key: z.string().trim().min(2).max(40).regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
  type: z.enum(['text', 'textarea', 'date', 'photos', 'voice', 'music']),
  label: localizedSchema,
  placeholder: localizedSchema.optional(),
  help: localizedSchema.optional(),
  required: z.boolean(),
  maxLength: z.number().int().min(1).max(5000).optional(),
  maxFiles: z.number().int().min(1).max(10).optional(),
});

export const templateInputSchema = z
  .object({
    id: z.string().trim().min(2).max(60).optional(),
    slug: slugSchema,
    momentId: z.string().trim().min(1).max(60),
    name: localizedSchema,
    description: z.object({ id: z.string().trim().min(1).max(1000), en: z.string().trim().min(1).max(1000) }),
    coverImage: z.string().trim().min(1).max(500),
    features: z.array(localizedSchema).max(10),
    fields: z.array(fieldSchema).min(1).max(16),
    price: z.number().int().min(0).max(MAX_TEMPLATE_PRICE_IDR).default(0),
    active: z.boolean(),
    order: z.number().int().min(0).max(999),
  })
  .strict();

export type PackageInput = z.infer<typeof packageInputSchema>;
export type MomentInput = z.infer<typeof momentInputSchema>;
export type TemplateInput = z.infer<typeof templateInputSchema>;

export const customerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  whatsapp: z.string().trim().min(8).max(20),
  email: z.union([z.literal(''), z.string().trim().email().max(120)]).optional(),
});

export type CustomerInput = z.infer<typeof customerSchema>;

export const orderRequestSchema = z.object({
  templateId: z.string().trim().min(1).max(80),
  packageId: z.string().trim().min(1).max(80),
  customer: customerSchema,
  customData: z.record(z.string(), z.union([z.string().max(5000), z.array(z.string().max(1000)).max(10)])),
});

export const settingsInputSchema = z.object({
  adminWhatsapp: z.string().trim().min(8).max(20),
  qrisImageUrl: z.union([z.literal(''), z.string().trim().url().max(600)]),
  launchNoteId: z.string().trim().min(1).max(1500),
  launchNoteEn: z.string().trim().min(1).max(1500),
  musicOptions: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        nameId: z.string().trim().min(1).max(100),
        nameEn: z.string().trim().min(1).max(100),
        url: z.string().trim().min(1).max(600),
        license: z.string().trim().max(300),
      }),
    )
    .max(12),
});

export const testimonialInputSchema = z.object({
  quoteId: z.string().trim().min(5).max(600),
  quoteEn: z.string().trim().min(5).max(600),
  author: z.string().trim().min(1).max(80),
  roleId: z.string().trim().min(1).max(100),
  roleEn: z.string().trim().min(1).max(100),
});

export type TestimonialInput = z.infer<typeof testimonialInputSchema>;

export const extensionInputSchema = z.object({
  accessKey: z.string().trim().min(10).max(120),
  days: z.number().int().min(1).max(365),
  note: z.string().trim().max(300).optional(),
});

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** Server-side validation of personalised values against the template's fields. */
export function validateCustomData(
  fields: TemplateField[],
  input: Record<string, unknown>,
  musicIds: string[],
): { ok: true; data: CustomData } | { ok: false; error: string } {
  const data: CustomData = {};
  for (const field of fields) {
    const raw = input[field.key];
    if (field.type === 'photos') {
      const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
      const urls = list.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
      if (field.required && urls.length === 0) return { ok: false, error: `FIELD_REQUIRED:${field.key}` };
      const maxFiles = field.maxFiles || 8;
      if (urls.length > maxFiles) return { ok: false, error: `FIELD_TOO_MANY:${field.key}` };
      if (urls.some((u) => !mediaUrlOk(u))) return { ok: false, error: `FIELD_BAD_URL:${field.key}` };
      data[field.key] = urls;
      continue;
    }
    if (field.type === 'voice') {
      const value = typeof raw === 'string' ? raw.trim() : '';
      if (field.required && !value) return { ok: false, error: `FIELD_REQUIRED:${field.key}` };
      if (value && !mediaUrlOk(value)) return { ok: false, error: `FIELD_BAD_URL:${field.key}` };
      data[field.key] = value;
      continue;
    }
    if (field.type === 'music') {
      const value = typeof raw === 'string' ? raw.trim() : '';
      if (field.required && !value) return { ok: false, error: `FIELD_REQUIRED:${field.key}` };
      if (value && !musicIds.includes(value)) return { ok: false, error: `FIELD_BAD_MUSIC:${field.key}` };
      data[field.key] = value;
      continue;
    }
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (field.required && isEmpty(value)) return { ok: false, error: `FIELD_REQUIRED:${field.key}` };
    if (field.maxLength && value.length > field.maxLength) return { ok: false, error: `FIELD_TOO_LONG:${field.key}` };
    if (field.type === 'date' && value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return { ok: false, error: `FIELD_BAD_DATE:${field.key}` };
    }
    data[field.key] = value;
  }
  return { ok: true, data };
}

export interface TemplateFileCheck {
  ok: boolean;
  error?: string;
}

/** Validate an uploaded, self-contained HTML template before it is stored. */
export function validateTemplateHtml(fileName: string, mime: string, size: number, html: string): TemplateFileCheck {
  const lower = (fileName || '').toLowerCase();
  if (!lower.endsWith('.html') && !lower.endsWith('.htm')) {
    return { ok: false, error: 'TEMPLATE_TYPE' };
  }
  const normalizedMime = (mime || '').toLowerCase();
  if (normalizedMime && !['text/html', 'application/xhtml+xml', 'application/octet-stream'].includes(normalizedMime)) {
    return { ok: false, error: 'TEMPLATE_TYPE' };
  }
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: 'TEMPLATE_EMPTY' };
  if (size > MAX_TEMPLATE_BYTES || Buffer.byteLength(html, 'utf8') > MAX_TEMPLATE_BYTES) {
    return { ok: false, error: 'TEMPLATE_TOO_LARGE' };
  }
  if (!/<html[\s>]/i.test(html) || !/<\/html>/i.test(html)) return { ok: false, error: 'TEMPLATE_NOT_HTML' };
  if (!/<script[\s>]/i.test(html)) return { ok: false, error: 'TEMPLATE_NO_SCRIPT' };
  // Self-contained only: no external scripts or stylesheets.
  if (/<script\b[^>]*\bsrc\s*=/i.test(html)) return { ok: false, error: 'TEMPLATE_EXTERNAL_SCRIPT' };
  if (/<link\b[^>]*\bhref\s*=/i.test(html)) return { ok: false, error: 'TEMPLATE_EXTERNAL_STYLE' };
  if (/<iframe\b/i.test(html)) return { ok: false, error: 'TEMPLATE_EMBED' };
  return { ok: true };
}

export function validateUploadDeclaration(
  purpose: string,
  mime: string,
  size: number,
  filename: string,
): { ok: boolean; error?: string; folder?: string } {
  if (!(purpose in UPLOAD_RULES)) return { ok: false, error: 'UPLOAD_PURPOSE' };
  const key = purpose as UploadPurpose;
  const rule = UPLOAD_RULES[key];
  const ext = (filename.split('.').pop() || '').toLowerCase();
  if (!rule.mime.includes((mime || '').toLowerCase()) && !rule.extensions.includes(ext)) {
    return { ok: false, error: 'UPLOAD_TYPE' };
  }
  if (!rule.extensions.includes(ext)) return { ok: false, error: 'UPLOAD_TYPE' };
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: 'UPLOAD_EMPTY' };
  if (size > rule.maxBytes) return { ok: false, error: 'UPLOAD_TOO_LARGE' };
  return { ok: true };
}

export function cleanLines(value: string): string[] {
  return value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function localizedLines(idLines: string, enLines: string): Localized[] {
  const a = cleanLines(idLines);
  const b = cleanLines(enLines);
  const length = Math.max(a.length, b.length);
  const out: Localized[] = [];
  for (let i = 0; i < length; i += 1) out.push({ id: a[i] || b[i] || '', en: b[i] || a[i] || '' });
  return out.filter((x) => x.id || x.en);
}
