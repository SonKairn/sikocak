import { SettingsManager } from '@/components/settings-manager';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { getSettings } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const store = getStore();
  const [settings, locale] = await Promise.all([getSettings(store), getLocale()]);
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Settings</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.settings.title')}</h1>
      <p className="mt-2 max-w-[72ch] text-sm leading-6 text-muted">{t(locale, 'admin.settings.subtitle')}</p>
      <div className="mt-6">
        <SettingsManager settings={settings} />
      </div>
    </div>
  );
}
