import { NextResponse } from 'next/server';
import { UPLOAD_RULES, type UploadPurpose } from '@/lib/constants';
import { SetupError } from '@/lib/errors';
import { validateUploadDeclaration } from '@/lib/validation';
import { isCloudinaryConfigured, isMockAllowedHere, getMissingCloudinaryVars } from '@/server/config';
import { signCloudinaryUpload } from '@/server/cloudinary';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { purpose?: string; mime?: string; size?: number; filename?: string }
      | null;
    if (!body?.purpose || !body.filename || !body.mime || typeof body.size !== 'number') {
      return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
    }
    const check = validateUploadDeclaration(body.purpose, body.mime, body.size, body.filename);
    if (!check.ok) {
      const status = check.error === 'UPLOAD_TOO_LARGE' ? 413 : 400;
      return NextResponse.json({ error: check.error }, { status });
    }
    const purpose = body.purpose as UploadPurpose;
    const rule = UPLOAD_RULES[purpose];
    if (isCloudinaryConfigured()) {
      return NextResponse.json(signCloudinaryUpload(purpose));
    }
    if (isMockAllowedHere()) {
      return NextResponse.json({
        provider: 'local',
        uploadUrl: `/api/uploads/local?purpose=${encodeURIComponent(purpose)}`,
        allowed: { maxBytes: rule.maxBytes, mime: rule.mime, extensions: rule.extensions },
      });
    }
    return NextResponse.json(
      { error: 'SETUP_CLOUDINARY', missing: getMissingCloudinaryVars() },
      { status: 503 },
    );
  } catch (error) {
    if (error instanceof SetupError) return NextResponse.json({ error: 'SETUP_CLOUDINARY', missing: error.missing }, { status: 503 });
    console.error('upload sign failed:', error);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
