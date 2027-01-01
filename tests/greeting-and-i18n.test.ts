import { describe, expect, it } from 'vitest';
import { BIRTHDAY_FIELDS, DEFAULT_MUSIC, SEED_PACKAGES, SEED_SETTINGS, SEED_TEMPLATES } from '@/lib/constants';
import { buildGreetingDocument, buildPayload, demoCustomData } from '@/lib/greeting';
import { dictionaries, t } from '@/lib/i18n';
import { INITIAL_TEST_TEMPLATE } from './fixtures';
import { hashPublicToken, makePublicToken, makeReadableOrderId } from '@/lib/tokens';

describe('bilingual dictionary', () => {
  it('has the same keys in Indonesian and English, all non-empty', () => {
    const idKeys = Object.keys(dictionaries.id).sort();
    const enKeys = Object.keys(dictionaries.en).sort();
    expect(enKeys).toEqual(idKeys);
    for (const key of idKeys) {
      expect(dictionaries.id[key as keyof typeof dictionaries.id].length).toBeGreaterThan(0);
      expect(dictionaries.en[key as keyof typeof dictionaries.en].length).toBeGreaterThan(0);
    }
  });
  it('defaults to Indonesian and replaces variables', () => {
    expect(t('id', 'home.heroCta')).toBe('Jelajahi Momen');
    expect(t('en', 'home.heroCta')).toBe('Explore Moments');
    expect(t('id', 'checkout.total')).toBe('Total');
    expect(t('en', 'footer.rights', { year: 2026 })).toContain('2026');
  });
});

describe('launch seed content', () => {
  it('keeps the owner WhatsApp number in local format and starts with no fake reviews', () => {
    expect(SEED_SETTINGS.adminWhatsapp).toBe('083159696918');
    expect(SEED_SETTINGS.testimonials).toEqual([]);
    expect(SEED_SETTINGS.qrisImageUrl).toBe('');
    expect(SEED_SETTINGS.musicOptions).toHaveLength(2);
  });
  it('ships the agreed packages, all within the limits', () => {
    const summary = SEED_PACKAGES.map((p) => [p.name.en, p.durationDays, p.price]);
    expect(summary).toEqual([
      ['Basic', 1, 3000],
      ['Standard', 3, 6000],
      ['Premium', 7, 10000],
    ]);
    for (const p of SEED_PACKAGES) {
      expect(p.durationDays).toBeLessThanOrEqual(7);
      expect(p.price).toBeLessThanOrEqual(10000);
    }
  });
  it('starts with no built-in template: the admin uploads every template', () => {
    expect(SEED_TEMPLATES).toHaveLength(0);
  });
});

describe('sandbox document and payload', () => {
  const payload = buildPayload({
    fields: { ...demoCustomData(BIRTHDAY_FIELDS), recipientName: 'Nara </script><img src=x onerror=alert(1)>' },
    templateFields: BIRTHDAY_FIELDS,
    settings: SEED_SETTINGS,
    locale: 'en',
    assetsBase: 'https://guttamoments.vercel.app/',
    demo: true,
    expiresAt: null,
  });
  const doc = buildGreetingDocument(INITIAL_TEST_TEMPLATE, payload);

  it('injects a strict CSP that blocks network connections', () => {
    expect(doc).toContain('Content-Security-Policy');
    expect(doc).toContain("connect-src 'none'");
    expect(doc).toContain("default-src 'none'");
    expect(doc).toContain("frame-src 'none'");
    expect(doc).toContain("form-action 'none'");
  });

  it('passes the payload safely without breaking out of the script tag', () => {
    const start = doc.indexOf('window.__GUTTA_DATA__=');
    expect(start).toBeGreaterThan(-1);
    const line = doc.slice(start, doc.indexOf('</script>', start));
    expect(line).not.toContain('</script>');
    expect(line).toContain('\\u003c/script\\u003e');
    expect(line).toContain('"locale":"en"');
  });

  it('normalises the asset base and passes recipient, sender, music, and fields', () => {
    expect(payload.assetsBase).toBe('https://guttamoments.vercel.app');
    expect(payload.demo).toBe(true);
    expect(payload.recipientName).toContain('Nara');
    expect(payload.senderName).toBe('Raka');
    expect(payload.settings.musicOptions).toEqual(DEFAULT_MUSIC);
    expect(payload.fields.photos).toHaveLength(6);
  });

});

describe('sample uploaded template', () => {
  it('stays a plain self-contained HTML document under the upload limit', () => {
    expect(INITIAL_TEST_TEMPLATE).toContain('window.__GUTTA_DATA__');
    expect(INITIAL_TEST_TEMPLATE).toContain('postMessage({type:"gutta:resize"');
    expect(Buffer.byteLength(INITIAL_TEST_TEMPLATE)).toBeLessThan(700 * 1024);
  });
});

describe('public tokens and order IDs', () => {
  it('creates long, unpredictable tokens and a stable SHA-256 lookup key', () => {
    const a = makePublicToken();
    const b = makePublicToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(40);
    expect(hashPublicToken(a)).toHaveLength(64);
    expect(hashPublicToken(a)).toBe(hashPublicToken(a));
    expect(hashPublicToken(a)).not.toBe(a);
  });
  it('creates a readable unique-looking order ID', () => {
    expect(makeReadableOrderId('a1b2c3')).toMatch(/^GM-\d{6}-A1B2C3$/);
  });
});
