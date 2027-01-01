import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PersonalPreview } from '@/components/personal-preview';
import { getRequestOrigin } from '@/lib/request-origin';
import { getSettings } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Preview hadiah / Gift preview',
  robots: { index: false, follow: false, nocache: true, noarchive: true },
};

export default async function PersonalPreviewPage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params;
  const store = getStore();
  const [template, moments, settings, assetsBase] = await Promise.all([
    store.get('templates', templateId),
    store.list('moments'),
    getSettings(store),
    getRequestOrigin(),
  ]);
  const moment = template ? moments.find((item) => item.id === template.momentId && item.active) : null;
  if (!template || !template.active || !moment || !template.latestVersion) notFound();
  const version = await store.get('templateVersions', template.latestVersion);
  if (!version) notFound();

  return <PersonalPreview template={template} html={version.html} settings={settings} assetsBase={assetsBase} />;
}
