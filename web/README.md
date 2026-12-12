# Surfing Ceylon — website (React + Next.js)

The surf camp website and the online booking page, built with Next.js (App Router) and React.
The booking API and the admin desk live in [`../backend`](../backend) and [`../admin`](../admin);
this app forwards `/api/*` and `/admin` to the backend, so everything shares one address.

## Run it

```bash
# 1. the booking API + admin (port 4000)
cd backend && npm start

# 2. the website (port 3000)
cd web
npm install
npm run dev          # development, with live reload
# or
npm run build && npm start
```

Then open:

- http://localhost:3000/ for the website
- http://localhost:3000/book for the booking page (the site's "Book" buttons open it in a new tab)
- http://localhost:3000/admin for the admin desk

## Settings

| Variable | What it does | Default |
| --- | --- | --- |
| `BACKEND_URL` | Where the backend runs. Read by `next dev` when it starts, and fixed into the app by `next build`: set it before building. | `http://localhost:4000` |
| `NEXT_PUBLIC_SC_API` | Call a booking API on another address directly instead of through `/api`. That address must list this site in its `ALLOWED_ORIGINS`. | empty (use `/api`) |

Behind this app the backend sees every visitor as the Next server. Start the backend with
`TRUST_PROXY=1` so its spam limits count real visitors (Next passes their address in `X-Forwarded-For`).

## Where things are

| Path | What |
| --- | --- |
| `app/layout.js` | `<html>`, fonts, shared SVG artwork, site-wide metadata |
| `app/(site)/` | Home, The Camp, Surf Spots, Packages, Contact, with header, menu, footer and page number |
| `app/book/` | The booking page: header only, opened in its own tab |
| `app/globals.css` | All styles (the site's original stylesheet) |
| `components/` | Header and menu (`Chrome`), page links with the sideways slide (`PageLink`, `Motion`), the moving boards (`Rider` on Home, `PathBoard` on the other pages), the contact form |
| `components/booking/` | The booking engine: steps, calendar, summary, confirmation |
| `data/*.ld.json`, `data/*.meta.json` | Each page's structured data (schema.org) and search/social tags |
| `public/` | Favicon, social image, robots.txt, sitemap.xml, llms.txt |

Pages now live at clean addresses (`/camp`, `/packages`, …). Old addresses such as `/camp.html` redirect to them.
