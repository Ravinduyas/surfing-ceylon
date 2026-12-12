// Where the site is served from: empty normally, "/surfing-ceylon" on GitHub Pages.
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

// The site's pages, in menu order. Their order also decides which way a page
// slides in (forward pages arrive from the right) and the page number bottom right.
export const PAGES = [
  { id: 'home', href: '/', label: 'Home' },
  { id: 'camp', href: '/camp', label: 'The Camp' },
  { id: 'spots', href: '/spots', label: 'Surf Spots' },
  { id: 'packages', href: '/packages', label: 'Packages' },
  { id: 'contact', href: '/contact', label: 'Contact' }
];

export function pageIndex(pathname) {
  const path = (pathname || '/').split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  return PAGES.findIndex((p) => p.href === path);
}

export const SITE_URL = 'https://surfingceylon.com';
export const CONTACT_EMAIL = 'hello@surfingceylon.example';
