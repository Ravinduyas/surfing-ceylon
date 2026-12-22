import './globals.css';
import Defs from '@/components/Defs';
import WebMcpTools from '@/components/WebMcpTools';
import { SITE_URL, BASE } from '@/lib/pages';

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="ard" href={BASE + '/.well-known/ard.json'} />
        <link rel="ai-catalog" href={BASE + '/.well-known/ai-catalog.json'} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wdth,wght@125,800&family=Barlow+Semi+Condensed:wght@400;500;600&family=Reenie+Beanie&display=swap"
        />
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
