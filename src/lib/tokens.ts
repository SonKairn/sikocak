import crypto from 'node:crypto';

export function makePublicToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashPublicToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function makeAccessKey(): string {
  return crypto.randomBytes(24).toString('base64url');
}

export function makeReadableOrderId(randomBytes = crypto.randomBytes(3).toString('hex')): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replace(/-/g, '');
  return `GM-${parts}-${randomBytes.toUpperCase()}`;
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}
