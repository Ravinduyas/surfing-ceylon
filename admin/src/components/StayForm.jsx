import { useEffect, useMemo, useState } from 'react';
import { useDesk } from '../App';
import { api } from '../lib/api';
import { day, money } from '../lib/format';

// Package, room, dates, surfers and extras, with the price worked out live by the server.
// excludeId leaves this booking's own room out of the count (when changing an existing stay).
export default function StayForm({ booking, excludeId = 0, submitLabel, onSubmit, onChange }) {
  const { cat } = useDesk();
  const [v, setV] = useState(() => {
    const b = booking || { package_id: cat.packages[0]?.id || '', room_id: cat.rooms[0]?.id || '', arrival: '', guests: 1, extras: [] };
    const extras = {};
    (b.extras || []).forEach((e) => { extras[e.id] = e.qty; });
    return { packageId: b.package_id || '', roomId: b.room_id || cat.rooms[0]?.id || '', arrival: b.arrival || '', guests: b.guests || 1, extras };
  });
  const [quote, setQuote] = useState(null);

  const payload = useMemo(() => {
    const extras = {};
    Object.keys(v.extras).forEach((k) => { if (Number(v.extras[k]) > 0) extras[k] = Number(v.extras[k]); });
    const pkg = v.packageId || null;
    return { packageId: pkg, roomId: pkg ? v.roomId : null, arrival: v.arrival, guests: Number(v.guests), extras };
  }, [v]);

  useEffect(() => { if (onChange) onChange(payload); }, [payload]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!payload.arrival) { setQuote(null); return; }
    let live = true;
    const t = setTimeout(() => {
      api('POST', '/api/admin/quote', { ...payload, excludeId })
        .then((q) => { if (live) setQuote(q); })
        .catch((e) => { if (live) setQuote({ error: e.message }); });
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [payload, excludeId]);

  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const setExtra = (id) => (e) => setV((s) => ({ ...s, extras: { ...s.extras, [id]: e.target.value } }));

  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (onSubmit) onSubmit(payload); }}>
      <div className="grid2">
        <label>Package
          <select value={v.packageId} onChange={set('packageId')}>
            {cat.packages.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.nights} nights{p.active ? '' : ' (off)'}</option>)}
            <option value="">Lessons only</option>
          </select>
        </label>
        <label>Room
          <select value={v.roomId} onChange={set('roomId')} disabled={!v.packageId}>
            {cat.rooms.map((r) => <option key={r.id} value={r.id}>{r.name}{r.active ? '' : ' (off)'}</option>)}
          </select>
        </label>
      </div>
      <div className="grid2">
        <label>Arrival (or lesson day)<input type="date" required value={v.arrival} onChange={set('arrival')} /></label>
        <label>Surfers<input type="number" min="1" max="30" required value={v.guests} onChange={set('guests')} /></label>
      </div>
      <div className="label">Extras</div>
      <div className="grid3">
        {cat.extras.map((e) => (
          <label key={e.id}>{e.name} <span className="muted">{money(e.price, cat.settings.currency)}/{e.unit}</span>
            <input type="number" min="0" max="60" value={v.extras[e.id] ?? 0} onChange={setExtra(e.id)} />
          </label>
        ))}
      </div>
      <ul className="lines">
        {quote && quote.error && <li><span className="red"><b>{quote.error}</b></span></li>}
        {quote && !quote.error && (
          <>
            {quote.lines.map((l, i) => <li key={i}><span>{l.label}<small>{l.detail}</small></span><b>{money(l.amount, cat.settings.currency)}</b></li>)}
            <li className="total">
              <span className="label">{quote.nights ? day(quote.arrival) + ' to ' + day(quote.departure) : day(quote.arrival)} · total</span>
              <b>{money(quote.total, cat.settings.currency)}</b>
            </li>
          </>
        )}
      </ul>
      {submitLabel && <button className="btn btn-red small" type="submit">{submitLabel}</button>}
    </form>
  );
}
