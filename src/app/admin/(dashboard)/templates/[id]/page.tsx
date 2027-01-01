import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { TemplateEditor, type VersionMeta } from '@/components/template-editor';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { pick } from '@/lib/format';
import { getSettings, sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminEditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore();
  const [template, moments, versionsRaw, settings, locale] = await Promise.all([
    store.get('templates', id),
    store.list('moments'),
    store.list('templateVersions'),
    getSettings(store),
    getLocale(),
  ]);
  if (!template) notFound();
  const versions = versionsRaw
    .filter((v) => v.templateId === id)
    .sort((a, b) => b.version - a.version);
  const latest = template.latestVersion ? versions.find((v) => v.id === template.latestVersion) : null;
  const metas: VersionMeta[] = versions.map((v) => ({ id: v.id, version: v.version, fileName: v.fileName, size: v.size, createdAt: v.createdAt }));

  return (
    <div>
      <Link href="/admin/templates" className="inline-flex items-center gap-2 text-xs font-bold text-muted transition hover:text-navy"><ArrowLeft className="h-4 w-4" /> {t(locale, 'admin.templates.back')}</Link>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">{t(locale, 'admin.templates.edit')}</div>
          <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{pick(template.name, locale)}</h1>
        </div>
        <div className="text-[11px] text-muted">{latest ? t(locale, 'admin.templates.currentVersion', { version: latest.id }) : t(locale, 'admin.templates.noVersion')}</div>
      </div>
      <div className="mt-6">
        <TemplateEditor
          template={template}
          moments={sortByOrder(moments)}
          versions={metas}
          latestHtml={latest?.html || null}
          latestVersionLabel={latest ? `v${latest.version} · ${latest.fileName}` : null}
          settings={settings}
        />
      </div>
    </div>
  );
}
