'use client';
import { useEffect, useState } from 'react';
import { DAYS, MONTHS, addDays, api, freeIn, money, monthOf, nice, nightsOf, unitsNeeded } from '@/lib/booking';
import { Choice, Head, Qty } from './parts';

const PLAIN_FIELDSET = { border: 0, padding: 0, margin: 0, minInlineSize: 0 };

/* ---------- 01 package ---------- */
export function PackageStep({ cat, pkg, onPick, currency }) {
  const minExtra = cat.extras.reduce((m, e) => Math.min(m, e.price), Infinity);
  return (
    <>
      <Head title="Pick your package" script="How long are you staying?" />
      <fieldset
        style={PLAIN_FIELDSET}
        toolparamtitle="Surf camp package"
        toolparamdescription="Surf camp package ID to book: dip (3 nights), week (7 nights), salty (14 nights), or lessons (lessons only)"
      >
        <div className="choice-grid">
          {cat.packages.map((p) => (
            <Choice key={p.id} name="pkg" value={p.id} checked={pkg === p.id} onPick={onPick}>
              <h3>{p.name}</h3>
              <p className="stat-sub">{p.nights} nights{p.sessions ? ' · ' + p.sessions + ' sessions' : ''}</p>
              <strong className="price">{money(p.price, currency)}</strong>
              <p className="choice-per">per person, shared room</p>
              <ul>{p.features.map((f, i) => <li key={i}>{f}</li>)}</ul>
            </Choice>
          ))}
          <Choice name="pkg" value="lessons" checked={pkg === 'lessons'} onPick={onPick}>
            <h3>Lessons only</h3>
            <p className="stat-sub">Staying somewhere else</p>
            <strong className="price">{money(minExtra, currency)}</strong>
            <p className="choice-per">a lesson or board, per day</p>
            <ul><li>Coached lessons, private coaching, board hire</li><li>Pick a day and add what you want</li></ul>
          </Choice>
        </div>
      </fieldset>
    </>
  );
}

/* ---------- 02 dates and guests ---------- */
function firstOpenMonth(start, openMonths) {
  // jump to the season if the first possible day is out of it
  for (let i = 0; i < 12 && !openMonths.includes(monthOf(start)); i++) start = addDays(start.slice(0, 7) + '-01', 32).slice(0, 7) + '-01';
  return start.slice(0, 7);
}

export function DatesStep({ cat, pkg, lessons, arrival, departure, guests, onGuests, onPick, dayState, mergeAvail, minDate }) {
  const [month, setMonth] = useState(() => firstOpenMonth(arrival || minDate, cat.settings.openMonths));
  const [loaded, setLoaded] = useState({});
  const [shown, setShown] = useState(null);                 // the last month whose free beds are in
  const [err, setErr] = useState('');
  const nights = pkg ? pkg.nights : 0;
  const fetchKey = month + '|' + nights;

  useEffect(() => {
    if (loaded[fetchKey]) { setShown(month); return; }
    let live = true;
    const first = month + '-01';
    const next = addDays(first, 31).slice(0, 7) + '-01';
    const to = addDays(next, nights + 1);
    api('GET', '/api/availability?from=' + first + '&to=' + to)
      .then((r) => { mergeAvail(r.nights); if (live) { setLoaded((l) => ({ ...l, [fetchKey]: true })); setShown(month); } })
      .catch((e) => { if (live) setErr(e.message); });
    return () => { live = false; };
  }, [fetchKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const max = cat.settings.maxGuests;
  const minMonth = minDate.slice(0, 7);
  const maxMonth = addDays(cat.settings.today, 540).slice(0, 7);
  const ym = shown;
  const stay = arrival && departure ? nightsOf(arrival, departure) : [];

  let cal;
  if (err) cal = <p className="engine-error">{err}</p>;
  else if (!ym) cal = <p className="loading">Checking the line-up…</p>;
  else {
    const y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7));
    const lead = (new Date(ym + '-01T00:00:00Z').getUTCDay() + 6) % 7;      // Monday first
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(<span key={'e' + i}></span>);
    for (let day = 1; day <= days; day++) {
      const d = ym + '-' + (day < 10 ? '0' : '') + day;
      const st = dayState(d);
      const cls = 'cal-day d-' + st + (d === arrival ? ' picked' : stay.includes(d) ? ' in-stay' : '') + (pkg && d === departure ? ' out' : '');
      const label = nice(d, { year: 'numeric' }) + (st === 'full' ? ', full' : st === 'closed' ? ', camp closed' : st === 'past' ? ', not available' : '');
      cells.push(
        <button key={d} type="button" className={cls} disabled={st !== 'ok'} aria-label={label}
          aria-pressed={d === arrival ? true : undefined} onClick={() => onPick(d)}>{day}</button>
      );
    }
    const moveTo = (delta) => setMonth(new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7));
    cal = (
      <>
        <div className="cal-head">
          <button type="button" className="cal-nav" aria-label="Previous month" disabled={ym <= minMonth} onClick={() => moveTo(-1)}>←</button>
          <b>{MONTHS[m - 1]} {y}</b>
          <button type="button" className="cal-nav" aria-label="Next month" disabled={ym >= maxMonth} onClick={() => moveTo(1)}>→</button>
        </div>
        <div className={'cal-grid' + (month !== ym ? ' dim' : '')}>
          {DAYS.map((d) => <span key={d} className="cal-dow">{d}</span>)}
          {cells}
        </div>
      </>
    );
  }

  return (
    <>
      <Head title={lessons ? 'Pick your day' : 'Pick your arrival'} script="When are you coming?" />
      <div className="guests">
        <span className="field-label">Surfers</span>
        <Qty value={guests} min={1} max={max} onChange={onGuests} />
        <span className="guests-note">More than {max}? Message us and we will plan it with you.</span>
      </div>
      <div className="cal">{cal}</div>
      <p className="cal-key"><span className="k"></span>Free <span className="k k-full"></span>Full <span className="k k-closed"></span>Camp closed</p>
      <p className="picked-line">
        {arrival && (pkg
          ? <>In <b>{nice(arrival)}</b>, out <b>{nice(departure)}</b> · {pkg.nights} nights</>
          : <>Your day: <b>{nice(arrival, { year: 'numeric' })}</b></>)}
      </p>
    </>
  );
}

/* ---------- 03 room ---------- */
export function RoomStep({ cat, pkg, arrival, departure, guests, room, onPick, avail, mergeAvail, onChecked, onError, currency }) {
  const [checked, setChecked] = useState(false);
  const nights = nightsOf(arrival, departure);

  useEffect(() => {
    let live = true;
    setChecked(false);
    api('GET', '/api/availability?from=' + arrival + '&to=' + departure)
      .then((r) => {
        if (!live) return;
        mergeAvail(r.nights);
        setChecked(true);
        onChecked(nightsOf(arrival, departure), r.nights);
      })
      .catch((e) => { if (live) onError(e.message); });
    return () => { live = false; };
  }, [arrival, departure]); // eslint-disable-line react-hooks/exhaustive-deps

  const cards = cat.rooms.map((r) => {
    const need = unitsNeeded(guests, r);
    const free = freeIn(avail, r, nights);
    return { r, need, free, fits: free >= need };
  });

  // a room picked earlier that no longer fits is let go
  const lost = checked && room && cards.some((c) => c.r.id === room && !c.fits);
  useEffect(() => { if (lost) onPick(null); }, [lost]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Head title="Pick your bed" script="Where do you sleep?" />
      {!checked ? <p className="loading">Counting beds…</p> : (
        <fieldset
          style={PLAIN_FIELDSET}
          toolparamtitle="Accommodation room type"
          toolparamdescription="Room type ID for your stay: shared (Shared Room), double (Private Double), or cabana (Garden Cabana)"
        >
          <div className="choice-grid">
            {cards.map(({ r, need, free, fits }) => {
              const unitWord = r.sleeps === 1 ? (need === 1 ? 'bed' : 'beds') : (need === 1 ? 'room' : 'rooms');
              return (
                <Choice key={r.id} name="room" value={r.id} checked={room === r.id} disabled={!fits} onPick={onPick}>
                  <h3>{r.name}</h3>
                  <p className="stat-sub">{r.summary}</p>
                  <strong className="price room-price">{r.supplement > 0 ? '+' + money(r.supplement * need * pkg.nights, currency) : 'Included'}</strong>
                  <p className="choice-per">
                    {r.supplement > 0 ? money(r.supplement, currency) + ' a night per ' + (r.sleeps === 1 ? 'bed' : 'room') + ' · ' : ''}
                    {need} {unitWord} for {guests}
                  </p>
                  <p className={'left ' + (fits ? '' : 'none')}>
                    {fits ? (free <= 3 ? 'Only ' + free + ' left' : 'Free for your dates') : 'Full for your dates'}
                  </p>
                </Choice>
              );
            })}
          </div>
        </fieldset>
      )}
    </>
  );
}

/* ---------- 04 extras ---------- */
export function ExtrasStep({ cat, lessons, extras, onChange, currency }) {
  return (
    <>
      <Head title={lessons ? 'Pick your lessons' : 'Add extras'} script={lessons ? 'What do you want to do?' : 'Anything else?'} />
      <ul className="price-list extras">
        {cat.extras.map((e) => (
          <li key={e.id}>
            <span>{e.name} <small>{money(e.price, currency)} per {e.unit}</small></span>
            <Qty value={extras[e.id] || 0} min={0} max={60} label={e.name} onChange={(v) => onChange(e.id, v)} />
          </li>
        ))}
      </ul>
      {!lessons && <p className="fine left-fine">Optional. You can also add these at camp.</p>}
    </>
  );
}

/* ---------- 05 your details ---------- */
export function DetailsStep({ levels, guest, onChange }) {
  const field = (name) => ({ name, value: guest[name], onChange: (e) => onChange(name, e.target.value) });
  return (
    <>
      <Head title="Your details" script="Nearly there" />
      <div className="enquiry details">
        <div className="two">
          <label>First name<input {...field('firstName')} autoComplete="given-name" required maxLength={80} toolparamtitle="First name" toolparamdescription="Guest's given / first name" /></label>
          <label>Last name<input {...field('lastName')} autoComplete="family-name" required maxLength={80} toolparamtitle="Last name" toolparamdescription="Guest's family / last name" /></label>
        </div>
        <div className="two">
          <label>Email<input {...field('email')} type="email" autoComplete="email" required maxLength={160} toolparamtitle="Email address" toolparamdescription="Email address for booking confirmation and payment details" /></label>
          <label>WhatsApp or phone<input {...field('phone')} type="tel" autoComplete="tel" maxLength={40} toolparamtitle="WhatsApp or phone" toolparamdescription="Optional WhatsApp or phone number with country code" /></label>
        </div>
        <div className="two">
          <label>Country<input {...field('country')} autoComplete="country-name" maxLength={60} toolparamtitle="Country" toolparamdescription="Guest's country of residence" /></label>
          <label>How much have you surfed?
            <select {...field('level')} toolparamtitle="Surf experience level" toolparamdescription="Guest's current surfing experience level">
              <option value="">Choose one</option>
              {levels.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
        </div>
        <label>Anything we should know<textarea {...field('notes')} rows={4} maxLength={2000} placeholder="Flight times, food allergies, who you are travelling with" toolparamtitle="Booking notes" toolparamdescription="Optional flight times, dietary requirements, allergies, or travel companion notes" /></label>
        {/* honeypot: people never see it, form-filling bots do */}
        <label className="hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" defaultValue="" toolparamtitle="Leave empty" toolparamdescription="Anti-spam honeypot field — must be left empty" /></label>
        <p className="stat-sub">We only use these details for your booking.</p>
      </div>
    </>
  );
}
