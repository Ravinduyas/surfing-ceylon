import { useDesk } from '../App';
import { api, formData } from '../lib/api';
import { STATUS } from '../lib/format';
import { Head, Empty } from '../components/bits';
import BookingTable from '../components/BookingTable';
import useLoad from './useLoad';

export default function Bookings({ q }) {
  const { counts } = useDesk();
  const status = q.get('status') || '';
  const params = new URLSearchParams();
  ['status', 'q', 'from', 'to'].forEach((k) => { if (q.get(k)) params.set(k, q.get(k)); });
  const key = params.toString();
  const data = useLoad(() => api('GET', '/api/admin/bookings?' + key), [key]);
  const tabs = [['', 'All'], ...Object.entries(STATUS)];

  function find(e) {
    e.preventDefault();
    const f = formData(e.currentTarget), p = new URLSearchParams();
    if (status) p.set('status', status);
    ['q', 'from', 'to'].forEach((k) => { if (f[k]) p.set(k, f[k]); });
    window.location.hash = '#/bookings?' + p;
  }

  return (
    <>
      <Head script="Every request and stay" title="Bookings">
        <a className="btn btn-line" href={'/api/admin/bookings.csv?' + key}>Export CSV</a>
        <a className="btn btn-red" href="#/new">Add a booking</a>
      </Head>
      <nav className="tabs" aria-label="Status">
        {tabs.map(([s, label]) => {
          const p = new URLSearchParams(params);
          if (s) p.set('status', s); else p.delete('status');
          return (
            <a key={s} className="tab" href={'#/bookings?' + p} aria-current={s === status ? 'page' : undefined}>
              {label}{s === 'new' && counts.new ? <span className="badge">{counts.new}</span> : null}
            </a>
          );
        })}
      </nav>
      <form className="filters" key={key} onSubmit={find}>
        <label>Search<input name="q" defaultValue={q.get('q') || ''} placeholder="Name, email, phone or reference" /></label>
        <label>Staying from<input type="date" name="from" defaultValue={q.get('from') || ''} /></label>
        <label>to<input type="date" name="to" defaultValue={q.get('to') || ''} /></label>
        <button className="btn btn-black small" type="submit">Find</button>
        {(params.get('q') || params.get('from') || params.get('to')) && <a className="link" href={'#/bookings' + (status ? '?status=' + status : '')}>Clear</a>}
      </form>
      {data ? <BookingTable list={data.bookings} empty="No bookings match." /> : <Empty>Paddling out…</Empty>}
    </>
  );
}
