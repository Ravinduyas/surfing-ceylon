import { useDesk } from '../App';
import { day, guestName, money, pkgName, plural, roomName } from '../lib/format';
import { Chip, Empty, openProps } from './bits';

export default function BookingTable({ list, empty }) {
  const { cat, openBooking } = useDesk();
  if (!list.length) return <Empty>{empty}</Empty>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Ref</th><th>Guest</th><th>Stay</th><th>Dates</th><th className="money">Total</th><th>Status</th></tr>
        </thead>
        <tbody>
          {list.map((b) => (
            <tr key={b.id} className="row" {...openProps(() => openBooking(b.id))}>
              <td><span className="ref">{b.ref}</span><span className="sub">{b.source === 'admin' ? 'added by hand' : 'website'}</span></td>
              <td>{guestName(b)}<span className="sub">{b.email}</span></td>
              <td>{pkgName(cat, b.package_id)}<span className="sub">{b.room_id ? roomName(cat, b.room_id) + ' · ' : ''}{plural(b.guests, 'surfer')}</span></td>
              <td>{day(b.arrival, true)}{b.nights ? <span className="sub">to {day(b.departure, true)}</span> : null}</td>
              <td className="money">{money(b.total, b.currency)}{b.paid ? <span className="sub">{money(b.paid, b.currency)} paid</span> : null}</td>
              <td><Chip status={b.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// a compact list of bookings (arrivals, who is in a room on a night)
export function BookingLines({ list, empty, first, detail }) {
  const { openBooking } = useDesk();
  if (!list.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="lines">
      {list.map((b) => (
        <li key={b.id} className="row" style={{ cursor: 'pointer' }} {...openProps(() => openBooking(b.id))}>
          <span><b className="ref">{first(b)}</b> &nbsp;{guestName(b)}<small>{detail(b)}</small></span>
          <Chip status={b.status} />
        </li>
      ))}
    </ul>
  );
}
