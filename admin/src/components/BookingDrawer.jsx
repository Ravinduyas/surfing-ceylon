import { useEffect, useRef, useState } from 'react';
import { useDesk } from '../App';
import { api, formData } from '../lib/api';
import { STATUS, day, guestName, money, pkgName, plural, roomName, when } from '../lib/format';
import { Chip, ConfirmButton } from './bits';
import StayForm from './StayForm';
import GuestFields from './GuestFields';

// One booking, in a panel that slides in from the right.
export default function BookingDrawer({ id, onClose }) {
  const { cat, toast, fail, refresh } = useDesk();
  const [data, setData] = useState(null);           // { booking, log }
  const ref = useRef(null);

  useEffect(() => {
    if (!id) { setData(null); return; }
    let live = true;
    api('GET', '/api/admin/bookings/' + id)
      .then((r) => { if (live) setData(r); })
      .catch((e) => { fail(e); onClose(); });
    return () => { live = false; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (data && !d.open) d.showModal();
    if (!data && d.open) d.close();
  }, [data]);

  function patch(changes, msg) {
    return api('PATCH', '/api/admin/bookings/' + data.booking.id, changes)
      .then((r) => { setData(r); toast(msg || 'Saved'); refresh(); })
      .catch(fail);
  }

  const b = data && data.booking;
  return (
    <dialog className="drawer" ref={ref} aria-label="Booking" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {b && <DrawerBody key={b.id + ':' + b.updated_at} b={b} log={data.log} cat={cat} patch={patch} onClose={onClose} />}
    </dialog>
  );
}

function DrawerBody({ b, log, cat, patch, onClose }) {
  const cur = b.currency;
  const balance = Math.max(0, b.total - b.paid);
  const phone = (b.phone || '').replace(/[^\d]/g, '');
  const acts = {
    new: [['confirmed', 'btn-red', 'Confirm'], ['cancelled', 'btn-line', 'Decline']],
    confirmed: [['paid', 'btn-red', 'Mark paid in full'], ['cancelled', 'btn-line', 'Cancel booking']],
    paid: [['confirmed', 'btn-line', 'Back to confirmed'], ['cancelled', 'btn-line', 'Cancel booking']],
    cancelled: [['new', 'btn-black', 'Reopen']]
  }[b.status] || [];

  const setStatus = (s) => patch(s === 'paid' ? { status: s, paid: b.total } : { status: s }, STATUS[s]);

  return (
    <>
      <div className="drawer-head">
        <div>
          <p className="script">{guestName(b)}</p>
          <h2 className="display">{b.ref}</h2>
          <Chip status={b.status} />
        </div>
        <button className="drawer-x" type="button" aria-label="Close" onClick={onClose}>✕</button>
      </div>

      <div className="drawer-body">
        <div className="actions">
          {acts.map(([s, cls, label]) => s === 'cancelled'
            ? <ConfirmButton key={s} className={'btn ' + cls} label={label} sure="Sure? Tap again" onConfirm={() => setStatus(s)} />
            : <button key={s} className={'btn ' + cls} type="button" onClick={() => setStatus(s)}>{label}</button>)}
          <a className="btn btn-black" href={mailto(b, cat)}>Email guest</a>
          {phone && <a className="btn btn-line" href={'https://wa.me/' + phone} target="_blank" rel="noopener">WhatsApp</a>}
        </div>

        <div className="grid2">
          <div>
            <h3 className="label">Stay</h3>
            <dl className="facts">
              <dt>Package</dt><dd>{pkgName(cat, b.package_id)}</dd>
              {b.room_id && <><dt>Room</dt><dd>{roomName(cat, b.room_id)} × {b.units}</dd></>}
              <dt>{b.nights ? 'Arrive' : 'Day'}</dt><dd>{day(b.arrival, true)}</dd>
              {b.nights > 0 && <><dt>Leave</dt><dd>{day(b.departure, true)} · {b.nights} nights</dd></>}
              <dt>Surfers</dt><dd>{b.guests}</dd>
              <dt>Made</dt><dd>{when(b.created_at)} · {b.source === 'admin' ? 'by hand' : 'website'}</dd>
            </dl>
          </div>
          <div>
            <h3 className="label">Guest</h3>
            <dl className="facts">
              <dt>Email</dt><dd><a href={'mailto:' + b.email}>{b.email}</a></dd>
              <dt>Phone</dt><dd>{b.phone || '–'}</dd>
              <dt>Country</dt><dd>{b.country || '–'}</dd>
              <dt>Level</dt><dd>{b.level || '–'}</dd>
            </dl>
          </div>
        </div>

        {b.notes && (
          <div>
            <h3 className="label">Guest wrote</h3>
            <p style={{ whiteSpace: 'pre-line' }}>{b.notes}</p>
          </div>
        )}

        <div>
          <h3 className="label">Price</h3>
          <ul className="lines">
            {b.lines.map((l, i) => <li key={i}><span>{l.label}<small>{l.detail}</small></span><b>{money(l.amount, cur)}</b></li>)}
            <li className="total"><span className="label">Total</span><b>{money(b.total, cur)}</b></li>
            <li><span>Paid</span><b>{money(b.paid, cur)}</b></li>
            <li><span>Still to pay</span><b>{money(balance, cur)}</b></li>
          </ul>
        </div>

        <form className="form" onSubmit={(e) => {
          e.preventDefault();
          const f = formData(e.currentTarget);
          patch({ paid: f.paid || 0, paymentLink: f.paymentLink.trim() }, 'Payment saved');
        }}>
          <h3 className="label">Payment</h3>
          <div className="grid2">
            <label>Amount paid ({cur})<input name="paid" type="number" min="0" step="0.01" data-num defaultValue={b.paid} /></label>
            <label>Payment link<input name="paymentLink" type="url" placeholder="https://…" defaultValue={b.payment_link || ''} /></label>
          </div>
          <button className="btn btn-black small" type="submit">Save payment</button>
        </form>

        <form className="form" onSubmit={(e) => { e.preventDefault(); patch({ adminNote: formData(e.currentTarget).adminNote }, 'Note saved'); }}>
          <label>Camp note (guests never see this)<textarea name="adminNote" rows="3" defaultValue={b.admin_note || ''} /></label>
          <button className="btn btn-black small" type="submit">Save note</button>
        </form>

        <details className="edit">
          <summary>Change the stay</summary>
          <StayForm booking={b} excludeId={b.id} submitLabel="Save and re-price" onSubmit={(p) => patch(p, 'Stay changed and priced again')} />
        </details>

        <details className="edit">
          <summary>Change guest details</summary>
          <form className="form" onSubmit={(e) => { e.preventDefault(); patch(formData(e.currentTarget), 'Guest details saved'); }}>
            <GuestFields guest={b} />
            <button className="btn btn-black small" type="submit">Save guest</button>
          </form>
        </details>

        <div>
          <h3 className="label">History</h3>
          <ul className="log">
            {log.map((l, i) => <li key={i}><time>{when(l.at)} · {l.who}</time>{l.action}</li>)}
          </ul>
        </div>
      </div>
    </>
  );
}

// "Email guest": opens the mail app with a message written for the booking's status
function mailto(b, cat) {
  const site = cat.settings.campName || 'Surfing Ceylon';
  const stay = pkgName(cat, b.package_id) + (b.room_id ? ', ' + roomName(cat, b.room_id) : '') + '\n' +
    (b.nights ? day(b.arrival, true) + ' to ' + day(b.departure, true) + ' (' + b.nights + ' nights)' : day(b.arrival, true)) +
    '\n' + plural(b.guests, 'surfer');
  let subject, text;
  if (b.status === 'cancelled') {
    subject = 'Your ' + site + ' booking ' + b.ref;
    text = 'Hi ' + b.first_name + ',\n\nThank you for wanting to surf with us. Sadly we cannot take booking ' + b.ref + ' for these dates:\n\n' + stay +
      '\n\nIf other dates work for you, reply to this email and we will find you a spot.\n\n' + site;
  } else if (b.status === 'new') {
    subject = 'We got your booking request ' + b.ref;
    text = 'Hi ' + b.first_name + ',\n\nThanks for your booking request ' + b.ref + ':\n\n' + stay + '\n\nTotal: ' + money(b.total, b.currency) +
      '\n\nWe are checking the line-up and will confirm shortly.\n\n' + site;
  } else {
    subject = 'Your ' + site + ' booking ' + b.ref + ' is confirmed';
    text = 'Hi ' + b.first_name + ',\n\nGood news: your booking ' + b.ref + ' is confirmed.\n\n' + stay + '\n\nTotal: ' + money(b.total, b.currency) +
      (b.paid ? '\nPaid so far: ' + money(b.paid, b.currency) : '') +
      (b.status !== 'paid' && b.payment_link ? '\n\nYou can pay here: ' + b.payment_link : '') +
      (b.status === 'paid' ? '\n\nYou are paid in full. Thank you.' : '') +
      '\n\nPack light, bring sunscreen, and tell us your flight times so we can plan your pick-up.\n\nSee you in the water,\n' + site;
  }
  return 'mailto:' + encodeURIComponent(b.email) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
}
