import { redirect } from 'next/navigation';

// Keep the public-facing admin vocabulary aligned with the new product direction.
// The existing media manager remains the single source of truth for uploads.
export default function AssetsPage() {
  redirect('/admin/media');
}
