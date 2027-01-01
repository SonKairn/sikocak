import { cookies } from 'next/headers';
import { DEFAULT_LOCALE } from './constants';
import type { Locale } from './types';

export const LOCALE_COOKIE = 'gm_locale';

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value === 'en' ? 'en' : DEFAULT_LOCALE;
}
