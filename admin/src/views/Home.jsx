import { useDesk } from '../App';
import { api } from '../lib/api';
import { day, money, pkgName, plural, roomName } from '../lib/format';
import { Head, Empty } from '../components/bits';
import BookingTable, { BookingLines } from '../components/BookingTable';
import useLoad from './useLoad';

export default function Home() {
  const { cat } = useDesk();
  const data = useLoad(() => Promise.all([api('GET', '/api/admin/summary'), api('GET', '/api/admin/bookings?status=new')]));
  if (!data) return <Empty>Paddling out…</Empty>;
  const [s, fresh] = data;
  const cur = s.currency;
  return (
    <>
      <Head script={day(s.today, true)} title="Today at camp"><a className="btn btn-red" href="#/new">Add a booking</a></Head>
      <div className="tiles">
        <Tile label="New requests" num={s.byStatus.new || 0} sub="waiting for a yes or no" href="#/bookings?status=new" hot={s.byStatus.new > 0} />
        <Tile label="In camp tonight" num={<>{s.inHouse}<small> / {s.capacity}</small></>} sub="surfers sleeping here" href="#/calendar" />
        <Tile label="Arriving this week" num={s.arrivals.length} sub={plural(s.departures, 'booking') + ' leaving today'} href="#/calendar" />
        <Tile label="Coming up" num={money(s.upcoming.booked, cur).replace(/(\.\d+)$/, '')} sub={money(s.upcoming.paid, cur) + ' of it paid'} href="#/bookings?status=confirmed" />
      </div>
      <div className="layout2 section">
        <div>
          <h3 className="label">New requests</h3>
          <BookingTable list={fresh.bookings} empty="Nothing waiting. Go surf." />
        </div>
        <div>
          <h3 className="label">Arriving in the next 7 days</h3>
          <BookingLines
            list={s.arrivals} empty="No one arriving this week."
            first={(b) => day(b.arrival)}
            detail={(b) => pkgName(cat, b.package_id) + (b.room_id ? ' · ' + roomName(cat, b.room_id) : '') + ' · ' + plural(b.guests, 'surfer')}
          />
        </div>
      </div>
    </>
  );
}

function Tile({ label, num, sub, href, hot }) {
  return (
    <a className={'spec tile' + (hot ? ' hot' : '')} href={href}>
      <span className="label">{label}</span>
      <strong className="num">{num}</strong>
      <p>{sub}</p>
    </a>
  );
}
