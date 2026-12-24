import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import type { ReactNode } from 'react';
import { claim, ogSize, site } from '@/content/site';
import './globals.css';

const font = Archivo({
  // Preloads Latin only. Vietnamese letters load when a page uses them.
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    url: '/',
    title: site.title,
    description: site.description,
    siteName: site.name,
    images: { url: '/og.png', ...ogSize, alt: `${site.name}: ${claim}` },
  },
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#ff7a5c',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={font.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
