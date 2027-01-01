import { HomeView } from '@/components/home-view';
import { getLocale } from '@/lib/locale-server';
import { demoCustomData, buildPayload } from '@/lib/greeting';
import { getRequestOrigin } from '@/lib/request-origin';
import { getSettings, sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const store = getStore();
  const [momentsRaw, templatesRaw, packagesRaw, settings, locale, assetsBase] = await Promise.all([
    store.list('moments'),
    store.list('templates'),
    store.list('packages'),
    getSettings(store),
    getLocale(),
    getRequestOrigin(),
  ]);
  const moments = sortByOrder(momentsRaw);
  const packages = sortByOrder(packagesRaw).filter((p) => p.active);
  const templates = sortByOrder(templatesRaw).filter((t) => t.active && t.latestVersion);
  const first = templates[0];
  let demo = null;
  if (first) {
    const moment = moments.find((m) => m.id === first.momentId);
    const version = first.latestVersion ? await store.get('templateVersions', first.latestVersion) : null;
    if (version && moment) {
      demo = {
        html: version.html,
        templateId: first.id,
        templateSlug: first.slug,
        momentSlug: moment.slug,
        payload: buildPayload({
          fields: demoCustomData(first.fields),
          templateFields: first.fields,
          settings,
          locale,
          assetsBase,
          demo: true,
          expiresAt: null,
        }),
      };
    }
  }
  return (
    <HomeView
      moments={moments}
      templates={templates}
      packages={packages}
      settings={settings}
      demo={demo}
    />
  );
}
