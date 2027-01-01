import { MediaLibrary } from '@/components/media-library';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { isCloudinaryConfigured } from '@/server/config';
import { listMedia } from '@/server/cloudinary';
import type { MediaItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const locale = await getLocale();
  let items: MediaItem[] = [];
  let error = '';
  try {
    items = await listMedia();
  } catch (err) {
    console.error('Media library list failed:', err);
    error = locale === 'id' ? 'Media tidak dapat dimuat. Periksa kunci Cloudinary.' : 'Media could not load. Check the Cloudinary keys.';
  }
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Media Library</div>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.92] tracking-[-0.025em] text-navy">{t(locale, 'admin.media.title')}</h1>
      <p className="mt-2 max-w-[72ch] text-sm leading-6 text-muted">{t(locale, 'admin.media.subtitle')}</p>
      {error && <p className="mt-4 rounded-xl bg-wine/10 px-4 py-3 text-xs font-semibold text-wine">{error}</p>}
      <div className="mt-6">
        <MediaLibrary items={items} cloudinaryReady={isCloudinaryConfigured()} />
      </div>
    </div>
  );
}
