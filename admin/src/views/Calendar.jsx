import { useState } from 'react';
import { useDesk } from '../App';
import { api, formData } from '../lib/api';
import { addDays, day, plural, roomName } from '../lib/format';
import { Head, Empty, ConfirmButton } from '../components/bits';
import { BookingLines } from '../components/BookingTable';
import useLoad from './useLoad';

const DAYS = 28;

// Four weeks of who sleeps where, plus closing dates.
export default function Calendar({ q }) {
  const { cat, toast, fail, refresh } = useDesk();
  const from = q.get('from') || cat.settings.today;
  const data = useLoad(() => Promise.all([
    api('GET', '/api/admin/occupancy?from=' + from + '&days=' + DAYS),
    api('GET', '/api/admin/closures')
  ]), [from]);
  const [sel, setSel] = useState(null);           // { n, room }

  if (!data) return <Empty>Paddling out…</Empty>;
  const [o, { closures }] = data;
  const nights = Object.keys(o.free).sort();
  const today = cat.settings.today;
  const closedOn = (n, room) => o.closures.some((c) => c.start <= n && c.end >= n && (!c.room_id || c.room_id === room));
  const onNight = (n, room) => o.bookings.filter((b) => b.arrival <= n && b.departure > n && (!room || b.room_id === room));

  function closeDates(e) {
    e.preventDefault();
    api('POST', '/api/admin/closures', formData(e.currentTarget)).then(() => { toast('Dates closed'); refresh(); }).catch(fail);
  }
  function reopen(id) {
    api('DELETE', '/api/admin/closures/' + id).then(() => { toast('Dates reopened'); refresh(); }).catch(fail);
  }

  return (
    <>
      <Head script={day(nights[0], true) + ' to ' + day(nights[nights.length - 1], true)} title="Who sleeps where">
        <a className="btn btn-line small" href={'#/calendar?from=' + addDays(from, -DAYS)}>← 4 weeks</a>
        <a className="btn btn-black small" href="#/calendar">Today</a>
        <a className="btn btn-line small" href={'#/calendar?from=' + addDays(from, DAYS)}>4 weeks →</a>
      </Head>

      <div className="table-wrap" style={{ border: 0 }}>
        <table className="occ">
          <thead>
            <tr>
              <th></th>
              {nights.map((n) => {
                const d = new Date(n + 'T00:00:00Z'), w = d.getUTCDay();
                return <th key={n} className={(w === 0 || w === 6 ? 'wknd' : '') + (n === today ? ' today' : '')}>{'SMTWTFS'[w]}<br />{d.getUTCDate()}</th>;
              })}
            </tr>
          </thead>
          <tbody>
            {o.rooms.map((room) => (
              <tr key={room.id}>
                <th className="room">{room.name}<span className="muted"> · {room.units}</span></th>
                {nights.map((n) => {
                  const closed = closedOn(n, room.id);
                  const used = closed ? 0 : room.units - o.free[n][room.id];
                  const k = room.units ? used / room.units : 0;
                  const cls = closed ? 'closed' : k >= 1 ? 'l3' : k >= .5 ? 'l2' : k > 0 ? 'l1' : '';
                  const isSel = sel && sel.n === n && sel.room === room.id;
                  return (
                    <td key={n}>
                      <button type="button" className={'cell ' + cls + (isSel ? ' sel' : '')}
                        title={room.name + ', ' + day(n) + ': ' + (closed ? 'closed' : used + ' of ' + room.units + ' taken')}
                        onClick={() => setSel({ n, room: room.id })}>
                        {closed ? '' : used || ''}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th className="room">Surfers in camp</th>
              {nights.map((n) => {
                const g = onNight(n).reduce((t, b) => t + b.guests, 0);
                return <td key={n}><span className="cell" style={{ cursor: 'default', borderColor: 'transparent' }}>{g || ''}</span></td>;
              })}
            </tr>
          </tbody>
        </table>
      </div>

      <p className="occ-key">
        <span><i></i>Free</span>
        <span><i style={{ background: 'rgba(179,18,43,.15)' }}></i>Some taken</span>
        <span><i style={{ background: 'rgba(179,18,43,.4)' }}></i>Half or more</span>
        <span><i style={{ background: 'var(--red)' }}></i>Full</span>
        <span><i className="cell closed" style={{ width: 14, height: 14, display: 'inline-block' }}></i>Closed</span>
        <span className="muted">Numbers are beds or rooms taken. Click one to see who.</span>
      </p>

      {sel && (
        <div className="section">
          <h3 className="label">{roomName(cat, sel.room)}, night of {day(sel.n, true)}</h3>
          <BookingLines
            list={onNight(sel.n, sel.room)} empty="Nobody in this one."
            first={(b) => b.ref}
            detail={(b) => day(b.arrival) + ' to ' + day(b.departure) + ' · ' + plural(b.guests, 'surfer') + ' · ' + b.units + ' taken'}
          />
        </div>
      )}

      <div className="layout2 section">
        <div>
          <h3 className="label">Closed dates</h3>
          {!closures.length ? <Empty>Open every night of the season.</Empty> : (
            <ul className="lines">
              {closures.map((c) => (
                <li key={c.id}>
                  <span>{day(c.start, true)} to {day(c.end, true)}<small>{c.room_id ? roomName(cat, c.room_id) : 'Whole camp'}{c.reason ? ' · ' + c.reason : ''}</small></span>
                  <ConfirmButton label="Reopen" onConfirm={() => reopen(c.id)} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <form className="spec form" onSubmit={closeDates}>
          <h3>Close dates</h3>
          <label>What
            <select name="roomId">
              <option value="">The whole camp</option>
              {cat.rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <div className="grid2">
            <label>First night<input type="date" name="start" required /></label>
            <label>Last night<input type="date" name="end" required /></label>
          </div>
          <label>Why (only you see this)<input name="reason" maxLength={200} placeholder="Roof repairs, private group, family visit" /></label>
          <button className="btn btn-red small" type="submit">Close these dates</button>
        </form>
      </div>
    </>
  );
}
