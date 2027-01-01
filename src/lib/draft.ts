'use client';

import type { CustomData } from './types';

export interface CustomizeDraft {
  customData: CustomData;
  savedAt: string;
}

export function draftKey(templateId: string): string {
  return `gm_draft_${templateId}`;
}

export function saveDraft(templateId: string, customData: CustomData): void {
  try {
    const draft: CustomizeDraft = { customData, savedAt: new Date().toISOString() };
    sessionStorage.setItem(draftKey(templateId), JSON.stringify(draft));
  } catch {
    // Browsers with storage disabled still reach checkout; only reload recovery is lost.
  }
}

export function loadDraft(templateId: string): CustomizeDraft | null {
  try {
    const raw = sessionStorage.getItem(draftKey(templateId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CustomizeDraft;
    if (!parsed || typeof parsed.customData !== 'object' || Array.isArray(parsed.customData)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(templateId: string): void {
  try {
    sessionStorage.removeItem(draftKey(templateId));
  } catch {
    // ignore
  }
}
