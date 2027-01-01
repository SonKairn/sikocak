import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { PACKAGE_FOLDER_MAP, UPLOAD_RULES, type UploadPurpose } from '@/lib/constants';
import { AppError } from '@/lib/errors';
import type { MediaItem } from '@/lib/types';
import { getMissingCloudinaryVars, isCloudinaryConfigured } from './config';

const LOCAL_PREFIX = 'guttamoments-local';

function configure() {
  if (!isCloudinaryConfigured()) {
    throw new AppError('SETUP_CLOUDINARY', 'Cloudinary is not configured.', 503);
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function uploadsDir(): string {
  return process.env.MOCK_UPLOAD_DIR || path.join(process.cwd(), '.data', 'uploads');
}

export function cloudinaryMissing(): string[] {
  return getMissingCloudinaryVars();
}

export interface SignedUpload {
  provider: 'cloudinary';
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  uploadUrl: string;
  extra: Record<string, string>;
  allowed: { maxBytes: number; mime: string[]; extensions: string[] };
}

/** Create a short-lived signature bound to one purpose and its Cloudinary folder. */
export function signCloudinaryUpload(purpose: UploadPurpose): SignedUpload {
  configure();
  const folder = PACKAGE_FOLDER_MAP[purpose];
  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string | number> = { folder, timestamp };
  const preset = (process.env.CLOUDINARY_UPLOAD_PRESET || '').trim();
  if (preset) params.upload_preset = preset;
  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET as string);
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME as string;
  return {
    provider: 'cloudinary',
    cloudName,
    apiKey: process.env.CLOUDINARY_API_KEY as string,
    timestamp,
    folder,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    extra: preset ? { upload_preset: preset } : {},
    allowed: {
      maxBytes: UPLOAD_RULES[purpose].maxBytes,
      mime: UPLOAD_RULES[purpose].mime,
      extensions: UPLOAD_RULES[purpose].extensions,
    },
  };
}

export function saveLocalUpload(fileName: string, bytes: Buffer): { url: string; name: string; size: number } {
  const dir = uploadsDir();
  fs.mkdirSync(dir, { recursive: true });
  const ext = (fileName.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${ext || 'bin'}`;
  fs.writeFileSync(path.join(dir, name), bytes);
  return { url: `/api/media/local/${name}`, name, size: bytes.length };
}

export function localPath(name: string): string | null {
  if (!/^[A-Za-z0-9._-]+$/.test(name)) return null;
  const full = path.join(uploadsDir(), name);
  const dir = uploadsDir();
  if (path.dirname(path.resolve(full)) !== path.resolve(dir)) return null;
  return full;
}

function localMedia(): MediaItem[] {
  const dir = uploadsDir();
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => fs.statSync(path.join(dir, name)).isFile())
    .map((name) => {
      const stat = fs.statSync(path.join(dir, name));
      const ext = (name.split('.').pop() || '').toLowerCase();
      const audio = ['mp3', 'm4a', 'wav', 'ogg', 'webm'].includes(ext);
      return {
        id: `${LOCAL_PREFIX}/${name}`,
        url: `/api/media/local/${name}`,
        publicId: name,
        folder: 'Local (.data/uploads)',
        resourceType: audio ? 'video' : 'image',
        format: ext,
        bytes: stat.size,
        originalName: name,
        createdAt: stat.birthtime.toISOString(),
        source: 'local' as const,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

interface CloudResource {
  public_id: string;
  secure_url: string;
  resource_type: string;
  format: string;
  bytes: number;
  created_at: string;
  folder?: string;
}

/** List uploaded media for the admin library. Falls back to local files in mock mode. */
export async function listMedia(): Promise<MediaItem[]> {
  if (!isCloudinaryConfigured()) return localMedia();
  configure();
  const items: MediaItem[] = [];
  for (const resourceType of ['image', 'video'] as const) {
    const result = (await cloudinary.api.resources({
      type: 'upload',
      resource_type: resourceType,
      prefix: 'guttamoments/',
      max_results: 100,
    })) as { resources?: CloudResource[] };
    for (const r of result.resources || []) {
      items.push({
        id: `${resourceType}/${r.public_id}`,
        url: r.secure_url,
        publicId: r.public_id,
        folder: r.public_id.split('/').slice(0, -1).join('/'),
        resourceType: r.resource_type,
        format: r.format,
        bytes: r.bytes,
        originalName: r.public_id.split('/').pop(),
        createdAt: new Date(r.created_at).toISOString(),
        source: 'cloudinary',
      });
    }
  }
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteMediaItem(item: Pick<MediaItem, 'source' | 'publicId' | 'resourceType'>): Promise<void> {
  if (item.source === 'local') {
    const p = localPath(item.publicId);
    if (p && fs.existsSync(p)) fs.unlinkSync(p);
    return;
  }
  configure();
  const result = (await cloudinary.uploader.destroy(item.publicId, {
    resource_type: item.resourceType === 'video' ? 'video' : 'image',
    invalidate: true,
  })) as { result?: string };
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new AppError('MEDIA_DELETE_FAILED', 'Cloudinary could not delete this file.', 502);
  }
}

export function cloudinaryUploadFolder(purpose: UploadPurpose): string {
  return PACKAGE_FOLDER_MAP[purpose];
}
