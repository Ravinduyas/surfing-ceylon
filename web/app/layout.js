import './globals.css';
import { Anton, Barlow_Semi_Condensed, Reenie_Beanie } from 'next/font/google';
import localFont from 'next/font/local';
import Defs from '@/components/Defs';
import WebMcpTools from '@/components/WebMcpTools';
import { SITE_URL, BASE } from '@/lib/pages';

// Only preload Anton (12 KiB) — the above-the-fold hero <h1> LCP font.
const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-anton'
});

// Static 800 / 125%-stretch Archivo slice (14 KiB instead of 90 KiB variable font), loaded on demand.
const archivo = localFont({
  src: './fonts/archivo-800-125-latin.woff2',
  weight: '800',
  style: 'normal',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'font-stretch', value: '125%' }],
  variable: '--font-archivo'
});

const barlow = Barlow_Semi_Condensed({
  weight: ['400', '600'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-barlow'
});

const reenie = Reenie_Beanie({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-reenie'
});

const FONT_VARS = `${anton.variable} ${archivo.variable} ${barlow.variable} ${reenie.variable}`;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: { url: BASE + '/favicon.svg', type: 'image/svg+xml' } },
  manifest: BASE + '/site.webmanifest',
  other: {
    'geo.region': 'LK-32',
    'geo.placename': 'Weligama, Southern Province, Sri Lanka',
    'geo.position': '5.9750;80.4297',
    ICBM: '5.9750, 80.4297'
  }
};

export const viewport = { themeColor: '#f1ede2' };

// "enter" starts the page-slide animation before anything is painted (see "page slide" in globals.css)
const ENTER = "document.documentElement.classList.add('enter')";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={FONT_VARS} suppressHydrationWarning>
      <head>
        <link rel="ard" href={BASE + '/.well-known/ard.json'} />
        <link rel="ai-catalog" href={BASE + '/.well-known/ai-catalog.json'} />
        <script dangerouslySetInnerHTML={{ __html: ENTER }} />
      </head>
      <body>
        <Defs />
        <WebMcpTools />
        {children}
      </body>
    </html>
  );
}
