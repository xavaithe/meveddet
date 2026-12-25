import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Meveddet · Huzur ve Muhabbetle Kurulan Yuvalar',
  description: 'İslami usullere uygun, veli gözetimli ciddi tanışma platformu.'
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-[#FAF8F5] text-[#1E293B] antialiased">{children}</body>
    </html>
  );
}
