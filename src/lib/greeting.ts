import { DEMO_DATA } from './constants';
import type { CustomData, Locale, Settings, TemplateField, TemplatePayload } from './types';

const CSP =
  "default-src 'none'; img-src https: http://localhost:* http://127.0.0.1:* data: blob:; media-src https: http://localhost:* http://127.0.0.1:* data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";

/**
 * Wrap admin-uploaded HTML with a strict CSP and the personalised payload.
 * The iframe uses sandbox="allow-scripts" (no same-origin access), so this
 * document runs in an opaque origin and cannot read the parent page.
 */
export function buildGreetingDocument(html: string, payload: TemplatePayload): string {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${CSP}">`;
  const json = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  const bootstrap = `<script>window.__GUTTA_DATA__=${json};window.__GUTTA_ASSETS__=${JSON.stringify(payload.assetsBase).replace(/</g, '\\u003c')};</script>`;
  let doc = html;
  if (/<head[^>]*>/i.test(doc)) {
    doc = doc.replace(/<head[^>]*>/i, (m) => `${m}\n${meta}\n${bootstrap}`);
  } else {
    doc = `${meta}\n${bootstrap}\n${doc}`;
  }
  return doc;
}

export function buildPayload(args: {
  fields: CustomData;
  templateFields: TemplateField[];
  settings: Pick<Settings, 'musicOptions'>;
  locale: Locale;
  assetsBase: string;
  demo: boolean;
  expiresAt: string | null;
}): TemplatePayload {
  const { fields, templateFields, settings, locale, assetsBase, demo, expiresAt } = args;
  const get = (key: string): string => {
    const value = fields[key];
    return typeof value === 'string' ? value : Array.isArray(value) ? value[0] || '' : '';
  };
  // Add fallbacks for any template-specific names of recipient / sender.
  const textField = (needle: string, fallback: string) => {
    const found = templateFields.find((f) => f.type === 'text' && f.key.toLowerCase().includes(needle));
    return (found && get(found.key)) || fallback;
  };
  return {
    fields,
    settings: { musicOptions: settings.musicOptions || [] },
    locale,
    assetsBase: assetsBase.replace(/\/$/, ''),
    demo,
    recipientName: get('recipientName') || textField('recipient', get('name')) || 'Sahabat',
    senderName: get('senderName') || textField('sender', '') || '',
    expiresAt,
  };
}

export function demoCustomData(fields: TemplateField[]): CustomData {
  const out: CustomData = {};
  for (const field of fields) {
    if (field.key in DEMO_DATA) out[field.key] = DEMO_DATA[field.key];
    else if (field.type === 'text') out[field.key] = field.key.toLowerCase().includes('recipient') ? DEMO_DATA.recipientName : DEMO_DATA.senderName;
    else if (field.type === 'textarea') out[field.key] = DEMO_DATA.message;
    else if (field.type === 'date') out[field.key] = DEMO_DATA.specialDate;
    else if (field.type === 'photos') out[field.key] = DEMO_DATA.photos;
    else if (field.type === 'voice') out[field.key] = '';
    else if (field.type === 'music') out[field.key] = DEMO_DATA.music;
  }
  return out;
}

export function sanitizeAssetBase(url: string): string {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.host}`;
  } catch {
    return 'http://localhost:3000';
  }
}
