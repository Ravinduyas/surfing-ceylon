// Surfing Ceylon server: the booking API at /api and the admin at /admin.
// The website itself is the Next.js app in ../web, which forwards /api and /admin here.
// No dependencies; needs Node 22.13 or newer (for node:sqlite).
//
//   npm start                      http://localhost:4000
//
// Settings, all optional, as environment variables:
//   PORT              port to listen on (default 4000)
//   DB_FILE           SQLite file (default ./data/surfing-ceylon.db)
//   ADMIN_EMAIL       first admin's email, used only when there is no admin yet
//   ADMIN_PASSWORD    first admin's password; without it a random one is printed once
//   ALLOWED_ORIGINS   comma-separated sites allowed to call the public booking API from
//                     another address, e.g. https://surfingceylon.com (the admin API never is)
//   SECURE_COOKIES    "1" when served over HTTPS
//   TRUST_PROXY       "1" behind a proxy that sets X-Forwarded-For (set it behind the Next.js site)
//   WEBSITE_URL       where the website runs; this server's / sends visitors there (default http://localhost:3000)
'use strict';
const http = require('http');
const path = require('path');
const { open } = require('./lib/db');
const { send, readJson, serveStatic, HttpError } = require('./lib/http');
const { build } = require('./lib/routes');
const auth = require('./lib/auth');

function createServer({ dbFile, env = process.env, quiet = false } = {}) {
  const db = open(dbFile || env.DB_FILE || path.join(__dirname, 'data', 'surfing-ceylon.db'));
  const first = auth.ensureAdmin(db, env);
  if (first && !quiet) {
    console.log('\nCreated the first admin account:');
    console.log('  email:    ' + first.email);
    if (first.generated) console.log('  password: ' + first.password + '   (shown once: sign in and change it under Settings)');
    console.log('');
  }

  const router = build(db, { secureCookies: env.SECURE_COOKIES === '1' });
  const origins = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const WEBSITE = (env.WEBSITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
  // the admin desk is a React app in ../admin; `npm run build` there puts it in ../admin/dist
  const ADMIN = path.resolve(__dirname, '..', 'admin', 'dist');
  const SECURITY = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'SAMEORIGIN'
  };

  const server = http.createServer(async (req, res) => {
    for (const [k, v] of Object.entries(SECURITY)) res.setHeader(k, v);
    const url = new URL(req.url, 'http://local');
    const pathname = decodeURIComponent(url.pathname);

    try {
      if (pathname.startsWith('/api/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        const isAdmin = pathname.startsWith('/api/admin/');

        // the public booking API may be called from the website on another address
        const origin = req.headers.origin;
        if (!isAdmin && origin && origins.includes(origin)) {
          res.setHeader('Access-Control-Allow-Origin', origin);
          res.setHeader('Vary', 'Origin');
          if (req.method === 'OPTIONS') {
            res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' });
            return res.end();
          }
        }

        const found = router.match(req.method, pathname);
        if (!found) throw new HttpError(404, 'No such API route.');
        if (found.wrongMethod) throw new HttpError(405, 'Method not allowed.');

        const ctx = {
          params: found.params,
          query: url.searchParams,
          body: {},
          ip: env.TRUST_PROXY === '1' ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress : req.socket.remoteAddress
        };

        if (isAdmin) {
          // admin calls that change things must carry this header; browsers will not send it
          // from another site without a CORS preflight, which this server never grants for /api/admin
          if (req.method !== 'GET' && req.headers['x-sc-admin'] !== '1') throw new HttpError(403, 'Missing admin header.');
          if (pathname !== '/api/admin/login') {
            ctx.admin = auth.current(db, req);
            if (!ctx.admin) throw new HttpError(401, 'Please sign in.');
          }
        }

        if (['POST', 'PUT', 'PATCH'].includes(req.method)) ctx.body = await readJson(req);
        return await found.handler(req, res, ctx);
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed.');
      if (pathname === '/admin') { res.writeHead(301, { Location: '/admin/', 'X-Robots-Tag': 'noindex, nofollow' }); return res.end(); }
      if (pathname.startsWith('/admin/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        if (serveStatic(ADMIN, pathname.slice('/admin'.length), res)) return;
        // the admin is one page: unknown paths fall back to it
        if (serveStatic(ADMIN, '/index.html', res)) return;
        return send(res, 503, 'The admin is not built yet. Run: cd admin && npm install && npm run build');
      } else if (pathname === '/') {
        res.writeHead(302, { Location: WEBSITE + '/' });     // the website is the Next.js app in ../web
        return res.end();
      }
      send(res, 404, 'Not found');
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500 && !quiet) console.error(err);
      if (res.headersSent) return res.end();
      send(res, status, { error: status === 500 ? 'Something went wrong on our side.' : err.message, ...(err.details || {}) });
    }
  });

  return { server, db };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 4000;
  const { server } = createServer();
  server.on('error', (err) => {
    if (err.code !== 'EADDRINUSE') throw err;
    console.error(`\nPort ${port} is already in use: the backend is probably running already in another terminal.`);
    console.error(`Stop that one first (Ctrl+C), or start this one on another port: PORT=4001 npm start\n`);
    process.exit(1);
  });
  server.listen(port, () => {
    console.log(`Surfing Ceylon booking API running at http://localhost:${port}/api/`);
    console.log(`  admin    http://localhost:${port}/admin/`);
    console.log('  The website is the Next.js app in ../web: cd ../web && npm run dev, then open http://localhost:3000');
  });
}

module.exports = { createServer };
