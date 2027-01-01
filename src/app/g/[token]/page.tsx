import type { Metadata } from 'next';
import { PublicGreeting } from '@/components/public-greeting';
import { GreetingUnavailable } from '@/components/greeting-unavailable';
import { getLocale } from '@/lib/locale-server';
import { getRequestOrigin } from '@/lib/request-origin';
import { buildPayload } from '@/lib/greeting';
import { hashPublicToken } from '@/lib/tokens';
import { isExpired } from '@/lib/order-machine';
import { getSettings } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sebuah hadiah untukmu / A gift for you',
  robots: { index: false, follow: false, nocache: true, noarchive: true },
};

export default async function GreetingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const store = getStore();
  const settings = await getSettings(store);
  const publication = await store.get('published', hashPublicToken(token));

  // Validate existence, active state, and expiry BEFORE fetching any greeting content.
  if (!publication) return <GreetingUnavailable kind="missing" settings={settings} />;
  if (!publication.active || isExpired(publication.expiresAt)) {
    return <GreetingUnavailable kind="expired" settings={settings} />;
  }

  const [version, locale, assetsBase] = await Promise.all([
    store.get('templateVersions', publication.templateVersion),
    getLocale(),
    getRequestOrigin(),
  ]);
  if (!version) return <GreetingUnavailable kind="missing" settings={settings} />;

  const payload = buildPayload({
    fields: publication.customData,
    templateFields: publication.fields,
    settings,
    locale,
    assetsBase,
    demo: false,
    expiresAt: publication.expiresAt,
  });

  return <PublicGreeting html={version.html} payload={payload} />;
}
