import { describe, expect, it } from 'vitest';
import { BIRTHDAY_FIELDS, MAX_TEMPLATE_BYTES } from '@/lib/constants';
import {
  validateCustomData,
  validateTemplateHtml,
  validateUploadDeclaration,
} from '@/lib/validation';

const validData = {
  recipientName: 'Nara',
  senderName: 'Raka',
  message: 'Selamat ulang tahun, Nara.',
  specialDate: '2026-12-31',
  photos: ['https://res.cloudinary.com/demo/image/upload/a.jpg', '/api/media/local/b.jpg'],
  hiddenNote: '',
  voiceNote: '',
  music: 'paper-waltz',
};

describe('custom greeting data validation', () => {
  it('accepts complete valid data and keeps only configured field keys', () => {
    const result = validateCustomData(BIRTHDAY_FIELDS, { ...validData, adminNote: 'drop me' }, ['paper-waltz', 'slow-sunday']);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.recipientName).toBe('Nara');
      expect(result.data).not.toHaveProperty('adminNote');
      expect(result.data.hiddenNote).toBe('');
    }
  });

  it('rejects missing required text or music', () => {
    for (const key of ['recipientName', 'message', 'music'] as const) {
      const result = validateCustomData(BIRTHDAY_FIELDS, { ...validData, [key]: '' }, ['paper-waltz']);
      expect(result.ok).toBe(false);
    }
  });

  it('allows a greeting without uploaded photos and uses the template fallback', () => {
    const result = validateCustomData(BIRTHDAY_FIELDS, { ...validData, photos: [] }, ['paper-waltz']);
    expect(result.ok).toBe(true);
  });

  it('supports up to eight photos and rejects excess photos, oversized text, bad dates, and unknown music', () => {
    const eightPhotos = Array.from({ length: 8 }, (_, index) => `https://a.test/${index + 1}.jpg`);
    const ninePhotos = [...eightPhotos, 'https://a.test/9.jpg'];
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, photos: eightPhotos }, ['paper-waltz']).ok).toBe(true);
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, photos: ninePhotos }, ['paper-waltz']).ok).toBe(false);
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, recipientName: 'x'.repeat(41) }, ['paper-waltz']).ok).toBe(false);
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, specialDate: '31-12-2026' }, ['paper-waltz']).ok).toBe(false);
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, music: 'not-in-settings' }, ['paper-waltz']).ok).toBe(false);
  });

  it('rejects unsafe or unsupported upload URLs', () => {
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, photos: ['javascript:alert(1)'] }, ['paper-waltz']).ok).toBe(false);
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, photos: ['/api/media/local/../../secret'] }, ['paper-waltz']).ok).toBe(false);
    expect(validateCustomData(BIRTHDAY_FIELDS, { ...validData, voiceNote: 'data:text/html,oops' }, ['paper-waltz']).ok).toBe(false);
  });

  it('allows an optional empty voice note and hidden note', () => {
    const result = validateCustomData(BIRTHDAY_FIELDS, { ...validData, voiceNote: '', hiddenNote: '' }, ['paper-waltz']);
    expect(result.ok).toBe(true);
  });
});

describe('template HTML upload validation', () => {
  const good = '<!doctype html><html><head><style>body{}</style></head><body><script>postMessage({type:"gutta:resize",height:720},"*")</script></body></html>';

  it('accepts a self-contained HTML file', () => {
    expect(validateTemplateHtml('card.html', 'text/html', Buffer.byteLength(good), good)).toEqual({ ok: true });
  });

  it('rejects Python and other non-HTML files', () => {
    expect(validateTemplateHtml('card.py', 'text/x-python', 100, 'print("hi")').error).toBe('TEMPLATE_TYPE');
    expect(validateTemplateHtml('card.txt', 'text/plain', 100, good).error).toBe('TEMPLATE_TYPE');
  });

  it('rejects files over 700 KB', () => {
    expect(validateTemplateHtml('big.html', 'text/html', MAX_TEMPLATE_BYTES + 1, good).error).toBe('TEMPLATE_TOO_LARGE');
  });

  it('rejects external scripts, stylesheets, iframes, and non-documents', () => {
    expect(validateTemplateHtml('a.html', 'text/html', 100, '<html><head><script src="https://cdn.test/x.js"></script></head><body></body></html>').error).toBe('TEMPLATE_EXTERNAL_SCRIPT');
    expect(validateTemplateHtml('a.html', 'text/html', 100, '<html><head><link href="https://cdn.test/x.css"></head><body><script>1</script></body></html>').error).toBe('TEMPLATE_EXTERNAL_STYLE');
    expect(validateTemplateHtml('a.html', 'text/html', 100, '<html><body><iframe src="x"></iframe><script>1</script></body></html>').error).toBe('TEMPLATE_EMBED');
    expect(validateTemplateHtml('a.html', 'text/html', 20, '<div>hello</div>').error).toBe('TEMPLATE_NOT_HTML');
    expect(validateTemplateHtml('a.html', 'text/html', 50, '<html><body>no script</body></html>').error).toBe('TEMPLATE_NO_SCRIPT');
  });
});

describe('upload declarations', () => {
  it('accepts supported image and audio types within limits', () => {
    expect(validateUploadDeclaration('customer-photo', 'image/jpeg', 1024, 'photo.jpg').ok).toBe(true);
    expect(validateUploadDeclaration('customer-audio', 'audio/mpeg', 1024, 'voice.mp3').ok).toBe(true);
    expect(validateUploadDeclaration('customer-audio', 'audio/mp4', 1024, 'voice.m4a').ok).toBe(true);
  });
  it('rejects bad types, oversized files, and unknown purposes', () => {
    expect(validateUploadDeclaration('customer-photo', 'image/jpeg', 1024, 'photo.exe').ok).toBe(false);
    expect(validateUploadDeclaration('customer-photo', 'application/pdf', 1024, 'file.pdf').ok).toBe(false);
    expect(validateUploadDeclaration('customer-photo', 'image/jpeg', 9 * 1024 * 1024, 'big.jpg').error).toBe('UPLOAD_TOO_LARGE');
    expect(validateUploadDeclaration('unknown', 'image/jpeg', 10, 'a.jpg').ok).toBe(false);
  });
});
