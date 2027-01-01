import type { Metadata } from 'next';
import { MomentsView, type MomentWithCount } from '@/components/moments-view';
import { sortByOrder } from '@/server/data';
import { getStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Momen / Moments' };

export default async function MomentsPage() {
  const store = getStore();
  const [moments, templates] = await Promise.all([store.list('moments'), store.list('templates')]);
  const activeTemplates = templates.filter((t) => t.active);
  const list: MomentWithCount[] = sortByOrder(moments).map((m) => ({
    ...m,
    templateCount: activeTemplates.filter((t) => t.momentId === m.id).length,
  }));
  return <MomentsView moments={list} />;
}
