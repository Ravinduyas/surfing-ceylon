import { useDesk } from '../App';
import { api, formData } from '../lib/api';
import { FULL_MONTHS } from '../lib/format';
import { Head, Empty, ConfirmButton } from '../components/bits';
import useLoad from './useLoad';

// How the booking page behaves, who can sign in, and your password.
export default function Settings() {
  const { me, toast, fail, refresh, loadCatalogue } = useDesk();
  const data = useLoad(() => Promise.all([api('GET', '/api/admin/settings'), api('GET', '/api/admin/users')]));
  if (!data) return <Empty>Paddling out…</Empty>;
  const [s, { users }] = data;

  function saveSettings(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = formData(form);
    d.currency = (d.currency || '').toUpperCase();
    d.openMonths = [...form.querySelectorAll('[data-month]')].filter((c) => c.checked).map((c) => Number(c.getAttribute('data-month')));
    api('PUT', '/api/admin/settings', d).then(() => { toast('Settings saved'); return loadCatalogue(); }).catch(fail);
  }
  function addUser(e) {
    e.preventDefault();
    const form = e.currentTarget;
    api('POST', '/api/admin/users', formData(form)).then(() => { form.reset(); toast('Added'); refresh(); }).catch(fail);
  }
  function removeUser(id) {
    api('DELETE', '/api/admin/users/' + id).then(() => { toast('Removed'); refresh(); }).catch(fail);
  }
  function changePassword(e) {
    e.preventDefault();
    const form = e.currentTarget;
    api('PUT', '/api/admin/password', formData(form)).then(() => { form.reset(); toast('Password changed. Other devices are signed out.'); }).catch(fail);
  }

  return (
    <>
      <Head script="How the booking page behaves" title="Settings" />
      <div className="layout2">
        <form className="spec form" onSubmit={saveSettings}>
          <h3>Booking page</h3>
          <label className="check"><input type="checkbox" name="bookingsOpen" defaultChecked={s.bookingsOpen} />Take bookings online</label>
          <div className="grid2">
            <label>Camp name<input name="campName" defaultValue={s.campName} /></label>
            <label>Reply-to email<input name="email" type="email" defaultValue={s.email} /></label>
            <label>WhatsApp<input name="whatsapp" defaultValue={s.whatsapp} /></label>
            <label>Currency<input name="currency" maxLength={3} defaultValue={s.currency} /></label>
            <label>Days of notice before arrival<input name="leadDays" type="number" min="0" max="60" data-num defaultValue={s.leadDays} /></label>
            <label>Most surfers per booking<input name="maxGuests" type="number" min="1" max="30" data-num defaultValue={s.maxGuests} /></label>
          </div>
          <div className="label">Open months</div>
          <div className="grid3">
            {FULL_MONTHS.map((m, i) => (
              <label key={m} className="check"><input type="checkbox" data-month={i + 1} defaultChecked={s.openMonths.includes(i + 1)} />{m}</label>
            ))}
          </div>
          <button className="btn btn-red" type="submit">Save settings</button>
        </form>

        <div>
          <div className="spec">
            <h3>Who can sign in</h3>
            <ul className="lines">
              {users.map((u) => (
                <li key={u.id}>
                  <span>{u.name}<small>{u.email}</small></span>
                  {u.id === me.id ? <span className="muted">you</span> : <ConfirmButton label="Remove" onConfirm={() => removeUser(u.id)} />}
                </li>
              ))}
            </ul>
            <form className="form" style={{ marginTop: 16 }} onSubmit={addUser}>
              <div className="grid2">
                <label>Name<input name="name" required /></label>
                <label>Email<input name="email" type="email" required /></label>
              </div>
              <label>Password (10 characters or more)<input name="password" type="password" minLength={10} autoComplete="new-password" required /></label>
              <button className="btn btn-black small" type="submit">Add person</button>
            </form>
          </div>

          <form className="spec form section" onSubmit={changePassword}>
            <h3>Your password</h3>
            <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
            <label>New password<input name="next" type="password" minLength={10} autoComplete="new-password" required /></label>
            <button className="btn btn-black small" type="submit">Change password</button>
          </form>
        </div>
      </div>
    </>
  );
}
