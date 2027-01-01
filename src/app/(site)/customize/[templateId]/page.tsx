import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CustomizeFlow } from '@/components/customize-flow';
import { getSettings, sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Personalisasi / Personalise' };

export default async function CustomizePage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params;
  const store = getStore();
  const [template, moments, packagesRaw, settings] = await Promise.all([
    store.get('templates', templateId),
    store.list('moments'),
    store.list('packages'),
    getSettings(store),
  ]);
  const moment = template ? moments.find((m) => m.id === template.momentId && m.active) : null;
  if (!template || !template.active || !moment || !template.latestVersion) notFound();
  const version = await store.get('templateVersions', template.latestVersion);
  if (!version) notFound();
  const packages = sortByOrder(packagesRaw).filter((p) => p.active);
  return <CustomizeFlow template={template} momentSlug={moment.slug} packages={packages} settings={settings} />;
}
