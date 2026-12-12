'use client';
import { money, nice } from '@/lib/booking';

// "Your booking" card beside the steps. Prices shown are the server's quote.
export default function Summary({ cat, pkg, lessons, arrival, departure, guests, room, quote, currency }) {
  const facts = [['Package', lessons ? 'Lessons only' : pkg ? pkg.name : '–']];
  if (arrival) {
    facts.push([pkg ? 'Arrive' : 'Day', nice(arrival, { year: 'numeric' })]);
    if (pkg) facts.push(['Leave', nice(departure, { year: 'numeric' }) + ' · ' + pkg.nights + ' nights']);
  }
  facts.push(['Surfers', guests]);
  const theRoom = room && cat.rooms.find((r) => r.id === room);
  if (theRoom) facts.push(['Room', theRoom.name]);

  let lines, total;
  if (quote && !quote.error) {
    lines = quote.lines.map((l, i) => (
      <li key={i}><span>{l.label}<small>{l.detail}</small></span><b>{money(l.amount, currency)}</b></li>
    ));
    total = money(quote.total, currency);
  } else if (quote && quote.error) {
    lines = <li className="sum-warn">{quote.error}</li>;
    total = '–';
  } else {
    lines = pkg ? <li><span>{pkg.name}<small>{guests} × {money(pkg.price, currency)}</small></span><b>{money(pkg.price * guests, currency)}</b></li> : null;
    total = pkg ? money(pkg.price * guests, currency) : '–';
  }

  return (
    <aside className="spec summary" aria-label="Your booking">
      <h3>Your booking</h3>
      <p className="stat-sub">Price worked out by the camp, per booking</p>
      <dl className="facts">
        {facts.map(([k, v]) => [<dt key={k + 't'}>{k}</dt>, <dd key={k + 'd'}>{v}</dd>])}
      </dl>
      <ul className="price-list">{lines}</ul>
      <p className="sum-total"><span>Total</span><strong className="price">{total}</strong></p>
      <p className="sum-note">Nothing to pay now. We confirm by email and send payment details with it.</p>
    </aside>
  );
}
