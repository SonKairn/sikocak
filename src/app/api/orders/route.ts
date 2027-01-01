import { NextResponse } from 'next/server';
import { SEED_SETTINGS } from '@/lib/constants';
import { AppError, SetupError } from '@/lib/errors';
import { isValidIndonesianWhatsapp, normalizeWhatsapp, templatePriceOf } from '@/lib/format';
import { makeAccessKey, makeReadableOrderId } from '@/lib/tokens';
import { orderRequestSchema, validateCustomData } from '@/lib/validation';
import type { Order, Settings } from '@/lib/types';
import { getSettings } from '@/server/data';
import { getStore } from '@/server/store';
import { SERVER_TIME } from '@/server/store/types';

export const runtime = 'nodejs';

function fail(error: unknown) {
  if (error instanceof SetupError) {
    return NextResponse.json({ error: 'SETUP_REQUIRED', missing: error.missing }, { status: 503 });
  }
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.code }, { status: error.status });
  }
  console.error('POST /api/orders failed:', error);
  return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = orderRequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
    const input = parsed.data;
    if (!isValidIndonesianWhatsapp(input.customer.whatsapp)) {
      return NextResponse.json({ error: 'INVALID_WHATSAPP' }, { status: 400 });
    }
    const store = getStore();
    const [template, pkg, settings] = await Promise.all([
      store.get('templates', input.templateId),
      store.get('packages', input.packageId),
      getSettings(store),
    ]);
    if (!template || !template.active) return NextResponse.json({ error: 'TEMPLATE_UNAVAILABLE' }, { status: 404 });
    if (!pkg || !pkg.active) return NextResponse.json({ error: 'PACKAGE_UNAVAILABLE' }, { status: 404 });
    if (!template.latestVersion) return NextResponse.json({ error: 'TEMPLATE_UNAVAILABLE' }, { status: 404 });
    const version = await store.get('templateVersions', template.latestVersion);
    if (!version) return NextResponse.json({ error: 'TEMPLATE_UNAVAILABLE' }, { status: 404 });

    const musicIds = (settings.musicOptions || SEED_SETTINGS.musicOptions).map((m) => m.id);
    const valid = validateCustomData(template.fields, input.customData, musicIds);
    if (!valid.ok) return NextResponse.json({ error: valid.error }, { status: 400 });

    const nowMarker = SERVER_TIME as unknown as string;
    const templatePrice = templatePriceOf(template);
    const order: Order = {
      id: makeAccessKey(),
      orderId: makeReadableOrderId(),
      customer: {
        name: input.customer.name,
        whatsapp: normalizeWhatsapp(input.customer.whatsapp),
        ...(input.customer.email ? { email: input.customer.email } : {}),
      },
      templateId: template.id,
      templateSlug: template.slug,
      templateName: template.name,
      templateVersion: version.id,
      templateCover: template.coverImage,
      packageId: pkg.id,
      packageName: pkg.name,
      durationDays: pkg.durationDays,
      templatePrice,
      amount: pkg.price + templatePrice,
      status: 'PENDING',
      fields: template.fields,
      customData: valid.data,
      createdAt: nowMarker,
      updatedAt: nowMarker,
      history: [{ status: 'PENDING', at: nowMarker }],
    };
    const saved = await store.createOrder(order);
    return NextResponse.json({ ok: true, accessKey: saved.id, orderId: saved.orderId }, { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
