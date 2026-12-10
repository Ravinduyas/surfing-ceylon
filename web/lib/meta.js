import { SITE_URL } from './pages';

// Builds a page's metadata from the same fields the old HTML pages carried.
export function pageMeta(m) {
  const url = m.canonical || SITE_URL + '/';
  return {
    title: { absolute: m.title },
    description: m.description,
    robots: m.robots,
    alternates: { canonical: url, types: { 'text/markdown': SITE_URL + '/llms.txt' } },
    openGraph: {
      type: 'website',
      siteName: 'Surfing Ceylon',
      locale: 'en_US',
      title: m.og.title,
      description: m.og.description,
      url,
      images: [{ url: SITE_URL + '/og-image.png', width: 1200, height: 630, alt: m.og.alt }]
    },
    twitter: {
      card: 'summary_large_image',
      title: m.tw.title,
      description: m.tw.description,
      images: [{ url: SITE_URL + '/og-image.png', alt: m.og.alt }]
    }
  };
}
