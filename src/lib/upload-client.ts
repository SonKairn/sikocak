'use client';

import type { UploadPurpose } from './constants';
import type { Locale } from './types';

interface SignResponse {
  provider: 'cloudinary' | 'local';
  uploadUrl: string;
  cloudName?: string;
  apiKey?: string;
  timestamp?: number;
  folder?: string;
  signature?: string;
  extra?: Record<string, string>;
  error?: string;
}

export interface UploadedFile {
  url: string;
  publicId?: string;
  provider: 'cloudinary' | 'local';
}

export function uploadErrorMessage(locale: Locale, code: string): string {
  const id: Record<string, string> = {
    SETUP_CLOUDINARY: 'Cloudinary belum diatur. Admin perlu menambahkan kunci Cloudinary terlebih dahulu.',
    UPLOAD_TYPE: 'Tipe file tidak didukung. Gunakan format yang tertera di bawah kolom.',
    UPLOAD_TOO_LARGE: 'Ukuran file terlalu besar.',
    UPLOAD_EMPTY: 'File kosong atau tidak dapat dibaca.',
    UPLOAD_PURPOSE: 'Jenis unggahan tidak dikenal.',
    NETWORK: 'Unggahan gagal. Periksa koneksi lalu coba lagi.',
  };
  const en: Record<string, string> = {
    SETUP_CLOUDINARY: 'Cloudinary is not set up yet. The admin needs to add Cloudinary keys first.',
    UPLOAD_TYPE: 'This file type is not supported. Use the format listed under the field.',
    UPLOAD_TOO_LARGE: 'The file is too large.',
    UPLOAD_EMPTY: 'The file is empty or cannot be read.',
    UPLOAD_PURPOSE: 'Unknown upload purpose.',
    NETWORK: 'Upload failed. Check your connection and try again.',
  };
  const table = locale === 'id' ? id : en;
  return table[code] || (locale === 'id' ? 'Unggahan gagal. Coba lagi.' : 'Upload failed. Try again.');
}

export async function uploadToStorage(purpose: UploadPurpose, file: File): Promise<UploadedFile> {
  let signRes: Response;
  try {
    signRes = await fetch('/api/uploads/sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ purpose, mime: file.type, size: file.size, filename: file.name }),
    });
  } catch {
    throw new Error('NETWORK');
  }
  const signed = (await signRes.json().catch(() => ({}))) as SignResponse;
  if (!signRes.ok) throw new Error(signed.error || 'NETWORK');

  if (signed.provider === 'local') {
    const fd = new FormData();
    fd.append('file', file);
    let res: Response;
    try {
      res = await fetch(signed.uploadUrl, { method: 'POST', body: fd });
    } catch {
      throw new Error('NETWORK');
    }
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) throw new Error(data.error || 'NETWORK');
    return { url: data.url, provider: 'local' };
  }

  const fd = new FormData();
  fd.append('file', file);
  fd.append('api_key', signed.apiKey || '');
  fd.append('timestamp', String(signed.timestamp));
  fd.append('folder', signed.folder || '');
  fd.append('signature', signed.signature || '');
  if (signed.extra) {
    for (const [k, v] of Object.entries(signed.extra)) fd.append(k, v);
  }
  let uploadRes: Response;
  try {
    uploadRes = await fetch(signed.uploadUrl, { method: 'POST', body: fd });
  } catch {
    throw new Error('NETWORK');
  }
  const data = (await uploadRes.json().catch(() => ({}))) as { secure_url?: string; public_id?: string; error?: { message?: string } };
  if (!uploadRes.ok || !data.secure_url) throw new Error(data.error?.message || 'NETWORK');
  return { url: data.secure_url, publicId: data.public_id, provider: 'cloudinary' };
}
