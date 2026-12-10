import { useRef } from 'react';
import { useDesk } from '../App';
import { api, formData } from '../lib/api';
import { Head } from '../components/bits';
import StayForm from '../components/StayForm';
import GuestFields from '../components/GuestFields';

// A walk-in, a WhatsApp, a friend of a friend.
export default function NewBooking() {
  const { toast, fail, openBooking } = useDesk();
  const stay = useRef(null);

  function save(e) {
    e.preventDefault();
    const data = { ...stay.current, ...formData(e.currentTarget) };
    if (!data.arrival) { toast('Pick an arrival date.', true); return; }
    api('POST', '/api/admin/bookings', data).then((b) => {
      toast('Booking ' + b.ref + ' saved');
      window.location.hash = '#/bookings';
      openBooking(b.id);
    }).catch(fail);
  }

  return (
    <>
      <Head script="A walk-in, a WhatsApp, a friend of a friend" title="Add a booking" />
      <div className="layout2">
        <div className="spec">
          <h3>The stay</h3>
          <StayForm onChange={(p) => { stay.current = p; }} />
        </div>
        <form className="spec form" onSubmit={save}>
          <h3>The guest</h3>
          <GuestFields />
          <div className="grid2">
            <label>Status
              <select name="status" defaultValue="confirmed">
                <option value="confirmed">Confirmed</option>
                <option value="new">New</option>
                <option value="paid">Paid</option>
              </select>
            </label>
          </div>
          <label>Camp note<textarea name="adminNote" rows="2" /></label>
          <button className="btn btn-red" type="submit">Save booking</button>
        </form>
      </div>
    </>
  );
}
