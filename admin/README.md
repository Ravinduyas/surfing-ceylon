# Surfing Ceylon — booking desk (React + Vite)

The admin for bookings, prices and settings. It talks to the booking API in [`../backend`](../backend).

## Run it

```bash
npm install

# while working on it: live reload on http://localhost:5173/admin/
# (/api is forwarded to the backend, which must be running on port 4000)
npm run dev

# for real use: build it; the backend then serves it at /admin
npm run build
```

After `npm run build`, the admin is at:

- http://localhost:4000/admin/ from the backend
- http://localhost:3000/admin from the website, which forwards it to the backend

Run `npm run build` again after changing anything in `src/`. Set `BACKEND_URL` if the backend is not on `http://localhost:4000` while using `npm run dev`.

## Where things are

| Path | What |
| --- | --- |
| `src/App.jsx` | Sign-in check, side rail, header, routing (`#/`, `#/bookings`, `#/calendar`, `#/new`, `#/catalogue`, `#/settings`) |
| `src/views/` | One file per page: Today, Bookings, Calendar, New, Prices, Settings |
| `src/components/BookingDrawer.jsx` | One booking: status buttons, email and WhatsApp, payment, notes, changing the stay or guest, history |
| `src/components/StayForm.jsx` | Package, room, dates, surfers and extras, with the live price from the server |
| `src/lib/api.js` | Calls to the API (adds the `X-SC-Admin` header the backend requires) |
| `src/admin.css` | All styles |
