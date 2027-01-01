import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope, Caveat } from 'next/font/google';
import { getLocale } from '@/lib/locale-server';
import { Providers } from '@/components/providers';
import './globals.css';

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const sans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

const script = Caveat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-caveat',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://guttamoments.vercel.app'),
  title: {
    default: 'Gutta Moments — Small Moments, Meaningful Memories.',
    template: '%s · Gutta Moments',
  },
  description:
    'Interactive digital greeting experiences for birthdays, anniversaries, graduations, and every moment worth remembering. Made with care in Indonesia.',
  icons: { icon: '/icon.svg' },
  openGraph: {
    title: 'Gutta Moments — Small Moments, Meaningful Memories.',
    description: 'Interactive digital greeting experiences, written and wrapped for one person.',
    type: 'website',
    images: ['/images/gutta-crest.webp'],
  },
};

export const viewport: Viewport = {
  themeColor: '#172033',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${display.variable} ${sans.variable} ${script.variable}`}>
      <body>
        <Providers initialLocale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
