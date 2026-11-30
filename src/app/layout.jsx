import './globals.css';
import ClientLayout from './ClientLayout';
import { Inter, Outfit } from 'next/font/google';
import Script from 'next/script';
import { SITE_URL } from '@/utils/slugUtils';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-heading',
});

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'DirectorioPY — Comercios y Servicios en Paraguay',
    template: '%s | DirectorioPY',
  },
  description:
    'Encontrá comercios, técnicos 24hs, clínicas, gastronomía y agro en Asunción, Gran Asunción, CDE y Encarnación. Contactá directo por WhatsApp sin comisiones.',
  openGraph: {
    title: 'DirectorioPY — Comercios y Servicios en Paraguay',
    description:
      'Encontrá comercios y servicios en Asunción, Fernando de la Mora, Luque, San Lorenzo, CDE y Encarnación. Contactá directo por WhatsApp.',
    url: SITE_URL,
    siteName: 'DirectorioPY',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'DirectorioPY — Comercios y Servicios en Paraguay',
      },
    ],
    locale: 'es_PY',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DirectorioPY — Comercios y Servicios en Paraguay',
    description:
      'Buscá comercios y servicios locales en Paraguay con mapa GPS, horarios y contacto directo por WhatsApp.',
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable}`}
    >
      <head>
        {adsenseClient && !adsenseClient.includes('XXXX') && (
          <Script
            id="adsense-script"
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
