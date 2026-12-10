/* Surfing Ceylon booking desk.
   One page, hash routes: #/ today, #/bookings, #/calendar, #/new, #/catalogue, #/settings.
   Talks to the API in ../backend on the same address; the session is an HttpOnly cookie. */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, whenSignedOut } from './lib/api';
import Login from './components/Login';
import BookingDrawer from './components/BookingDrawer';
import Toast from './components/Toast';
import Home from './views/Home';
import Bookings from './views/Bookings';
import Calendar from './views/Calendar';
import NewBooking from './views/NewBooking';
import Catalogue from './views/Catalogue';
import Settings from './views/Settings';

const VIEWS = { '': Home, bookings: Bookings, calendar: Calendar, new: NewBooking, catalogue: Catalogue, settings: Settings };
const NAV = [['', 'Today'], ['bookings', 'Bookings'], ['calendar', 'Calendar'], ['new', 'New'], ['catalogue', 'Prices'], ['settings', 'Settings']];

const Desk = createContext(null);
export const useDesk = () => useContext(Desk);

function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '');
  const i = h.indexOf('?');
  return { name: i < 0 ? h : h.slice(0, i), q: new URLSearchParams(i < 0 ? '' : h.slice(i + 1)), raw: h };
}

export default function App() {
  const [me, setMe] = useState(undefined);          // undefined while checking, null when signed out
  const [cat, setCat] = useState(null);
  const [counts, setCounts] = useState({});
  const [route, setRoute] = useState(parseHash);
  const [version, setVersion] = useState(0);        // bumping it reloads the page behind the drawer
  const [bookingId, setBookingId] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const viewRef = useRef(null);

  const toast = useCallback((msg, bad = false) => setToastMsg({ msg, bad, at: Date.now() }), []);
  const fail = useCallback((e) => toast(e.message, true), [toast]);
  const loadCatalogue = useCallback(() => api('GET', '/api/admin/catalogue').then((c) => { setCat(c); return c; }), []);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  // signed in?
  useEffect(() => {
    whenSignedOut(() => { setMe(null); setBookingId(null); });
    fetch('/api/admin/me', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json().then((r) => setMe(r.admin)) : setMe(null)))
      .catch(() => setMe(null));
  }, []);

  useEffect(() => { if (me) loadCatalogue().catch(fail); }, [me, loadCatalogue, fail]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // the "new requests" count beside Bookings, fresh on every page and change
  useEffect(() => {
    if (!me) return;
    api('GET', '/api/admin/summary').then((s) => setCounts(s.byStatus)).catch(() => {});
  }, [me, route.raw, version]);

  // replay the page's slide-in on every page change
  useEffect(() => {
    const v = viewRef.current;
    if (!v) return;
    v.style.animation = 'none';
    void v.offsetWidth;
    v.style.animation = '';
  }, [route.raw]);

  if (me === undefined) return null;
  if (!me) return <><Login onSignedIn={setMe} /><Toast toast={toastMsg} /></>;

  const View = VIEWS[route.name] || Home;
  const desk = { me, cat, setCat, loadCatalogue, counts, toast, fail, refresh, version, openBooking: setBookingId };

  return (
    <Desk.Provider value={desk}>
      <div className="app">
        <aside className="rail">
          <nav className="rail-nav" aria-label="Admin">
            {NAV.map(([name, label]) => (
              <a key={name} href={'#/' + name} aria-current={route.name === name || (!VIEWS[route.name] && name === '') ? 'page' : undefined}>
                {label}
                {name === 'bookings' && counts.new > 0 && <span className="badge" title={counts.new + ' new requests'}>{counts.new}</span>}
              </a>
            ))}
          </nav>
        </aside>
        <header className="top">
          <a className="logo" href="#/">
            <span className="logo-name">Surfing Ceylon</span>
            <span className="logo-sub">Booking desk</span>
          </a>
          <div className="top-right">
            <span className="who">{me.name} · {me.email}</span>
            <a className="btn btn-black small" href="/" target="_blank" rel="noopener">View site</a>
            <button className="btn btn-red small" type="button" onClick={() => api('POST', '/api/admin/logout').finally(() => setMe(null))}>Sign out</button>
          </div>
        </header>
        <main className="view" ref={viewRef} tabIndex={-1}>
          {cat ? <View key={route.name} q={route.q} /> : <p className="empty">Paddling out…</p>}
        </main>
      </div>
      {cat && <BookingDrawer id={bookingId} onClose={() => setBookingId(null)} />}
      <Toast toast={toastMsg} />
    </Desk.Provider>
  );
}
