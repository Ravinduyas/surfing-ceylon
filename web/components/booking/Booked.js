'use client';
import PageLink from '@/components/PageLink';
import { money, nice } from '@/lib/booking';

// Shown once the booking request is in.
export default function Booked({ booking: b, pkg, currency }) {
  return (
    <div className="booked">
      <p className="script">Board waxed, kettle on</p>
      <h2 className="mega red rough">Stoked</h2>
      <p className="book-copy">
        Your booking request is in. We check the line-up and confirm by email to <b>{b.email}</b> within a day, with how to pay.
      </p>
      <div className="spec ticket">
        <p className="stat-sub">Your reference</p>
        <strong className="ref">{b.ref}</strong>
        <dl className="facts">
          <dt>{pkg ? 'Package' : 'Booking'}</dt><dd>{pkg ? pkg.name : 'Lessons only'}</dd>
          <dt>{pkg ? 'Dates' : 'Day'}</dt>
          <dd>{nice(b.arrival, { year: 'numeric' })}{pkg ? ' to ' + nice(b.departure, { year: 'numeric' }) : ''}</dd>
          <dt>Surfers</dt><dd>{b.guests}</dd>
          <dt>Total</dt><dd><b>{money(b.total, currency)}</b></dd>
        </dl>
      </div>
      <div className="book-actions">
        <PageLink className="btn btn-black" href="/">Back to the beach</PageLink>
        <PageLink className="btn btn-red" href="/contact">Ask us something</PageLink>
      </div>
    </div>
  );
}
