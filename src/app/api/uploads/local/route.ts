import { NextResponse } from 'next/server';
import { isCloudinaryConfigured, isMockAllowedHere } from '@/server/config';
import { saveLocalUpload } from '@/server/cloudinary';
import { validateUploadDeclaration } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isMockAllowedHere() || (isCloudinaryConfigured() && process.env.DATA_BACKEND !== 'mock')) {
    return NextResponse.json({ error: 'LOCAL_UPLOAD_DISABLED' }, { status: 403 });
  }
  try {
    const purpose = new URL(request.url).searchParams.get('purpose') || '';
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) return NextResponse.json({ error: 'FILE_REQUIRED' }, { status: 400 });
    const check = validateUploadDeclaration(purpose, file.type, file.size, file.name);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: check.error === 'UPLOAD_TOO_LARGE' ? 413 : 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length > 0 && !validateUploadDeclaration(purpose, file.type, bytes.length, file.name).ok) {
      return NextResponse.json({ error: 'UPLOAD_TOO_LARGE' }, { status: 413 });
    }
    const saved = saveLocalUpload(file.name, bytes);
    return NextResponse.json({ provider: 'local', url: saved.url, publicId: saved.name, originalName: file.name, bytes: saved.size });
  } catch (error) {
    console.error('local upload failed:', error);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
