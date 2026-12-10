# Surfing Ceylon — booking backend

One Node server with no dependencies (Node 22.13 or newer, for the built-in `node:sqlite`). It serves:

| Address | What |
|---|---|
| `/api/…` | the booking API |
| `/admin/` | the booking desk in `../admin` |
| `/` | sends visitors on to the website |

The website and the booking page are the Next.js app in [`../web`](../web), which forwards `/api` and `/admin` to this server. Run both:

```
cd backend && npm start      # http://localhost:4000
cd web && npm run dev        # http://localhost:3000  (site, /book and /admin)
```

```
cd backend
npm start        # http://localhost:4000
npm test         # API tests against a throwaway in-memory database
```

On the first start it creates the admin account. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` for that first start, or it makes a random password and prints it once. Change the password under **Settings** in the admin after you sign in.

## Settings (environment variables, all optional)

- `PORT`: the port to listen on (default 4000)
- `DB_FILE`: the SQLite file (default `data/surfing-ceylon.db`, which git ignores; back this file up)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`: the first admin, used only while there is no admin yet
- `ALLOWED_ORIGINS`: other sites allowed to call the public booking API, comma-separated. Needed only if the website calls this server directly on another address (`NEXT_PUBLIC_SC_API` in `../web`) instead of through its `/api` forwarding.
- `SECURE_COOKIES=1`: set this when the server runs over HTTPS
- `TRUST_PROXY=1`: set this behind a proxy that sets `X-Forwarded-For`, such as the Next.js site
- `WEBSITE_URL`: where the website runs; this server's `/` sends visitors there (default `http://localhost:3000`)

## How booking works

- **Packages** have a fixed number of nights and a price per person, which includes a shared bed.
- **Rooms** have a count (`units`) and a number of guests each one sleeps. A booking takes `ceil(guests / sleeps)` units for every night of the stay. The supplement is added per unit per night.
- **Extras** are priced per item.
- **Lessons only**: no room and no nights, just a day plus at least one extra.
- New website bookings start as `new`. Staff move them to `confirmed`, then `paid`, or to `cancelled`. Any booking that is not cancelled holds its room.
- The server works out every price again and checks availability inside one transaction, so two guests cannot both take the last bed.
- **Closed dates**, for the whole camp or one room type, block bookings. So do the months the camp is closed and the minimum notice before arrival. Staff adding a booking by hand are not held to the season or the notice rule, but they are held to the room count.
- Emails are not sent automatically. In the admin, **Email guest** opens your mail app with a confirmation already written for the booking's status. Paste a payment link into the booking first if you use one.
