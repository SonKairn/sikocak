import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { TemplateEditor } from '@/components/template-editor';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { getSettings, sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminNewTemplatePage() {
  const store = getStore();
  const [moments, settings, locale] = await Promise.all([store.list('moments'), getSettings(store), getLocale()]);
  return (
    <div>
      <Link href="/admin/templates" className="inline-flex items-center gap-2 text-xs font-bold text-muted transition hover:text-navy"><ArrowLeft className="h-4 w-4" /> {t(locale, 'admin.templates.back')}</Link>
      <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.templates.newTitle')}</h1>
      <p className="mt-2 max-w-[68ch] text-sm leading-6 text-muted">{t(locale, 'admin.templates.uploadOnly')}</p>
      <div className="mt-6">
        <TemplateEditor template={null} moments={sortByOrder(moments)} versions={[]} latestHtml={null} latestVersionLabel={null} settings={settings} />
      </div>
    </div>
  );
}
