// The booking API and the admin desk run in ../backend (default http://localhost:4000).
// Next forwards /api and /admin there, so the site, the booking page and the admin share one address.
const BACKEND = (process.env.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '');

// `npm run build:pages` makes a static copy for GitHub Pages (no forwarding, no redirects there).
const PAGES = process.env.PAGES_EXPORT === '1';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" }
];

/** @type {import('next').NextConfig} */
const nextConfig = PAGES
  ? {
      reactStrictMode: true,
      output: 'export',
      basePath: BASE,
      trailingSlash: true,
      images: { unoptimized: true },
      experimental: { inlineCss: true }
    }
  : {
      reactStrictMode: true,
      poweredByHeader: false,
      experimental: { inlineCss: true },
      async rewrites() {
        return [
          { source: '/api/:path*', destination: `${BACKEND}/api/:path*` },
          { source: '/admin', destination: `${BACKEND}/admin/` },
          { source: '/admin/:path*', destination: `${BACKEND}/admin/:path*` }
        ];
      },
      // old addresses from the static site keep working
      async redirects() {
        return [
          { source: '/index.html', destination: '/', permanent: true },
          ...['camp', 'spots', 'packages', 'contact', 'book'].map((n) => ({ source: `/${n}.html`, destination: `/${n}`, permanent: true }))
        ];
      },
      async headers() {
        return [
          {
            source: '/:path*',
            headers: SECURITY_HEADERS
          },
          {
            source: '/.well-known/:file(ard\\.json|ai-catalog\\.json)',
            headers: [
              { key: 'Content-Type', value: 'application/ai-catalog+json; charset=utf-8' },
              { key: 'Access-Control-Allow-Origin', value: '*' }
            ]
          },
          {
            source: '/.well-known/mcp-server-card.json',
            headers: [
              { key: 'Content-Type', value: 'application/mcp-server-card+json; charset=utf-8' },
              { key: 'Access-Control-Allow-Origin', value: '*' }
            ]
          },
          {
            source: '/.well-known/agent-card.json',
            headers: [
              { key: 'Content-Type', value: 'application/agent-card+json; charset=utf-8' },
              { key: 'Access-Control-Allow-Origin', value: '*' }
            ]
          }
        ];
      }
    };

export default nextConfig;
