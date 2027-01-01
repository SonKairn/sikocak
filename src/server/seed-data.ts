import { SEED_MOMENTS, SEED_PACKAGES, SEED_SETTINGS } from '@/lib/constants';
import type {
  Moment,
  Package,
  Settings,
  Template,
  TemplateVersion,
} from '@/lib/types';

const BASE_TIME = '2026-01-01T00:00:00.000Z';

/**
 * Starter content for a fresh install: seven moments, three packages, and
 * default settings. Templates are never seeded. The admin creates a template
 * and uploads its HTML from the dashboard.
 */
export function buildSeedSeedlings(): {
  moments: Moment[];
  templates: Template[];
  templateVersions: TemplateVersion[];
  packages: Package[];
  settings: Settings;
} {
  const moments: Moment[] = SEED_MOMENTS.map((m, index) => ({
    id: m.slug,
    slug: m.slug,
    name: m.name,
    tagline: m.tagline,
    description: m.description,
    coverImage: m.coverImage,
    accent: m.accent,
    icon: m.icon,
    active: m.active,
    order: index + 1,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  }));
  const templates: Template[] = [];
  const templateVersions: TemplateVersion[] = [];
  const packages: Package[] = SEED_PACKAGES.map((p) => ({
    ...p,
    features: p.features.map((f) => ({ ...f })),
  }));
  const settings: Settings = { ...SEED_SETTINGS, musicOptions: SEED_SETTINGS.musicOptions.map((m) => ({ ...m })) };
  return { moments, templates, templateVersions, packages, settings };
}
