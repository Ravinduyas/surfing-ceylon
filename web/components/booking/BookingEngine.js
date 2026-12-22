'use client';
/* Surfing Ceylon booking engine.
   Steps: package, dates and guests, room, extras, your details. The catalogue, free beds
   and every price come from the booking API (../backend), which checks everything again
   when the booking is sent, so nothing here can change what a booking costs. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PageLink from '@/components/PageLink';
import { addDays, api, freeIn, monthOf, nightsOf, roomFits, two, unitsNeeded } from '@/lib/booking';
import { PackageStep, DatesStep, RoomStep, ExtrasStep, DetailsStep } from './steps';
import Summary from './Summary';
import Booked from './Booked';
import FullDialog from './FullDialog';
import { Head } from './parts';

const LABELS = { pkg: 'Package', dates: 'Dates', room: 'Room', extras: 'Extras', details: 'Your details' };
const EMPTY_GUEST = { firstName: '', lastName: '', email: '', phone: '', country: '', level: '', notes: '' };

export default function BookingEngine() {
  const [cat, setCat] = useState(null);
  const [problem, setProblem] = useState(null);         // 'closed' | 'down' when online booking can't be used
  const [pkg, setPkg] = useState(null);                 // package id, 'lessons', or null
  const [arrival, setArrival] = useState(null);
  const [guests, setGuests] = useState(1);
  const [room, setRoom] = useState(null);
  const [extras, setExtras] = useState({});
  const [guest, setGuest] = useState(EMPTY_GUEST);
  const [step, setStep] = useState(0);
  const [avail, setAvail] = useState({});               // night -> { roomId: free units }, merged from every fetch
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [booked, setBooked] = useState(null);
  const [fullOpen, setFullOpen] = useState(false);
  const engine = useRef(null);
  const form = useRef(null);

  /* ---------- derived ---------- */
  const thePkg = cat && pkg && pkg !== 'lessons' ? cat.packages.find((p) => p.id === pkg) || null : null;
  const departure = arrival ? addDays(arrival, thePkg ? thePkg.nights : 0) : null;
  const flow = pkg === 'lessons' ? ['pkg', 'dates', 'extras', 'details'] : ['pkg', 'dates', 'room', 'extras', 'details'];
  const key = flow[Math.min(step, flow.length - 1)];
  const currency = cat ? cat.settings.currency : 'USD';
  const extraCount = Object.values(extras).reduce((t, n) => t + (n || 0), 0);

  const mergeAvail = useCallback((nights) => setAvail((a) => ({ ...a, ...nights })), []);

  const minDate = cat ? addDays(cat.settings.today, cat.settings.leadDays) : null;
  const dayState = useCallback((d) => {
    if (d < minDate) return 'past';
    const nights = thePkg ? nightsOf(d, addDays(d, thePkg.nights)) : [d];
    if (!nights.every((n) => cat.settings.openMonths.includes(monthOf(n)))) return 'closed';
    if (!thePkg) return 'ok';
    return cat.rooms.some((r) => roomFits(avail, r, nights, guests)) ? 'ok' : 'full';
  }, [cat, thePkg, avail, guests, minDate]);

  /* ---------- start ---------- */
  useEffect(() => {
    api('GET', '/api/catalogue').then((c) => {
      setCat(c);
      if (!c.settings.bookingsOpen) { setProblem('closed'); return; }
      const want = new URLSearchParams(window.location.search).get('package');
      if (want && (want === 'lessons' || c.packages.some((p) => p.id === want))) { setPkg(want); setStep(1); }
    }).catch(() => setProblem('down'));
  }, []);

  /* ---------- live price from the server ---------- */
  const payload = useMemo(() => {
    const x = {};
    Object.keys(extras).forEach((k) => { if (extras[k]) x[k] = extras[k]; });
    return { packageId: pkg === 'lessons' ? null : pkg, roomId: pkg === 'lessons' ? null : room, arrival, guests, extras: x };
  }, [pkg, room, arrival, guests, extras]);

  useEffect(() => {
    const p = payload;
    // ask the server only once there is enough to price
    if (!p.arrival || (p.packageId && !p.roomId) || (!p.packageId && !Object.keys(p.extras).length)) { setQuote(null); return; }
    let live = true;
    const t = setTimeout(() => {
      api('POST', '/api/quote', p)
        .then((q) => { if (live) setQuote(q); })
        .catch((e) => { if (live) setQuote({ error: e.message }); });
    }, 180);
    return () => { live = false; clearTimeout(t); };
  }, [payload]);

  /* ---------- moving between steps ---------- */
  function go(i, scroll = true) {
    setStep(Math.max(0, Math.min(i, flow.length - 1)));
    setError('');
    if (scroll && engine.current) {
      const top = engine.current.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
    }
  }

  function valid() {
    if (key === 'pkg') return pkg ? '' : 'Pick a package, or lessons only.';
    if (key === 'dates') {
      if (!arrival) return 'Pick a date on the calendar.';
      const st = dayState(arrival);
      if (st !== 'ok') return st === 'full' ? 'Those dates are full for ' + guests + ' surfers. Try another date.' : 'That date is not available.';
      return '';
    }
    if (key === 'room') return room ? '' : 'Pick where you would like to sleep.';
    if (key === 'extras') return pkg === 'lessons' && !extraCount ? 'Add at least one lesson or extra.' : '';
    if (!guest.firstName.trim() || !guest.lastName.trim()) return 'Tell us your first and last name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest.email.trim())) return 'Enter an email address we can reply to.';
    return '';
  }

  function submit(e) {
    e.preventDefault();
    const msg = valid();
    if (msg) { setError(msg); return; }
    if (key === 'details') send();
    else go(step + 1);
  }

  async function send() {
    const website = form.current?.elements.website?.value || '';
    setSending(true);
    try {
      const b = await api('POST', '/api/bookings', { ...payload, ...guest, website });
      setBooked(b);
      requestAnimationFrame(() => engine.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (e) {
      setSending(false);
      if (e.status === 409 && e.data && e.data.roomId) {
        // someone took the last bed while this form was open
        setRoom(null);
        go(flow.indexOf('room'));
        setError(e.message + ' Pick another room or change your dates.');
      } else {
        setError(e.message);
      }
    }
  }

  /* ---------- choices ---------- */
  function pickPkg(id) {
    setPkg(id);
    if (id === 'lessons') setRoom(null);
  }

  function pickArrival(d) {
    setArrival(d);
    // a room picked earlier may not fit the new dates
    if (room && thePkg) {
      const r = cat.rooms.find((x) => x.id === room);
      if (r && !roomFits(avail, r, nightsOf(d, addDays(d, thePkg.nights)), guests)) setRoom(null);
    }
  }

  // the room step fetches the exact stay; if nothing fits, say so
  const roomsChecked = useCallback((nights, fresh) => {
    const all = { ...avail, ...fresh };
    if (!cat.rooms.some((r) => freeIn(all, r, nights) >= unitsNeeded(guests, r))) setFullOpen(true);
  }, [avail, cat, guests]);

  /* ---------- render ---------- */
  if (booked) {
    return (
      <section className="band engine" id="engine" ref={engine} aria-live="polite">
        <Booked booking={booked} pkg={thePkg} currency={currency} />
      </section>
    );
  }

  let body;
  if (problem) {
    body = (
      <>
        <Head title="Booking by message" script={problem === 'closed' ? 'Online booking is paused' : 'We could not reach the booking desk'} />
        <p className="lead">
          {problem === 'closed'
            ? 'We are taking bookings by message right now. Write to us with your dates and we will sort it out.'
            : 'The booking system did not answer. Write to us with your dates and we will book you in by hand.'}
        </p>
        <div className="book-actions left-actions"><PageLink className="btn btn-red" href="/contact">Get in touch</PageLink></div>
      </>
    );
  } else if (!cat) {
    body = <p className="loading">Waxing the boards…</p>;
  } else if (key === 'pkg') {
    body = <PackageStep cat={cat} pkg={pkg} onPick={pickPkg} currency={currency} />;
  } else if (key === 'dates') {
    body = (
      <DatesStep
        cat={cat} pkg={thePkg} lessons={pkg === 'lessons'} arrival={arrival} departure={departure}
        guests={guests} onGuests={setGuests} onPick={pickArrival}
        dayState={dayState} mergeAvail={mergeAvail} minDate={minDate}
      />
    );
  } else if (key === 'room') {
    body = (
      <RoomStep
        cat={cat} pkg={thePkg} arrival={arrival} departure={departure} guests={guests}
        room={room} onPick={setRoom} avail={avail} mergeAvail={mergeAvail}
        onChecked={roomsChecked} onError={setError} currency={currency}
      />
    );
  } else if (key === 'extras') {
    body = <ExtrasStep cat={cat} lessons={pkg === 'lessons'} extras={extras} onChange={(id, v) => setExtras((x) => ({ ...x, [id]: v }))} currency={currency} />;
  } else {
    body = <DetailsStep levels={cat.settings.levels} guest={guest} onChange={(k, v) => setGuest((g) => ({ ...g, [k]: v }))} />;
  }

  const ready = cat && !problem;
  return (
    <section className="band engine" id="engine" ref={engine} aria-live="polite">
      <ol className="steps" aria-label="Booking steps">
        {ready && flow.map((k, n) => {
          const inner = <><b>{two(n + 1)}</b><span>{LABELS[k]}</span></>;
          return (
            <li key={k} className={n === step ? 'now' : n < step ? 'done' : undefined} aria-current={n === step ? 'step' : undefined}>
              {n < step ? <button type="button" onClick={() => go(n)}>{inner}</button> : inner}
            </li>
          );
        })}
      </ol>

      <div className="engine-grid">
        <form
          className="engine-main"
          ref={form}
          noValidate
          toolname="configure_surf_booking"
          tooldescription="Configure and submit a surf camp booking request at Surfing Ceylon in Weligama, Sri Lanka across package, dates, room type, optional extras, and guest contact details."
          onSubmit={submit}
        >
          <div key={ready ? key : 'wait'} className="step-in">{body}</div>
          <p className="engine-error" role="alert" hidden={!error}>{error}</p>
          {ready && (
            <div className="engine-nav">
              <button className="btn btn-black" type="button" hidden={step === 0} onClick={() => go(step - 1)}>Back</button>
              <button className="btn btn-red" type="submit" disabled={sending}>
                {sending ? 'Sending…' : key === 'details' ? 'Send booking request' : 'Next'}
              </button>
            </div>
          )}
        </form>

        {ready && pkg && (
          <Summary
            cat={cat} pkg={thePkg} lessons={pkg === 'lessons'} arrival={arrival} departure={departure}
            guests={guests} room={room} quote={quote} currency={currency}
          />
        )}
      </div>

      <FullDialog open={fullOpen} onClose={() => setFullOpen(false)} onBack={() => { setFullOpen(false); go(flow.indexOf('dates')); }} />
    </section>
  );
}
