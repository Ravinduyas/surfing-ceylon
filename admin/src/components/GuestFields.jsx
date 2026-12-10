import { useDesk } from '../App';

// Name, contact details, surf level and notes. Uncontrolled: read them with formData().
export default function GuestFields({ guest = {} }) {
  const { cat } = useDesk();
  return (
    <>
      <div className="grid2">
        <label>First name<input name="firstName" required defaultValue={guest.first_name || ''} /></label>
        <label>Last name<input name="lastName" required defaultValue={guest.last_name || ''} /></label>
        <label>Email<input name="email" type="email" required defaultValue={guest.email || ''} /></label>
        <label>Phone<input name="phone" defaultValue={guest.phone || ''} /></label>
        <label>Country<input name="country" defaultValue={guest.country || ''} /></label>
        <label>Level
          <select name="level" defaultValue={guest.level || ''}>
            <option value="">–</option>
            {cat.settings.levels.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
      </div>
      <label>Guest notes<textarea name="notes" rows="3" defaultValue={guest.notes || ''} /></label>
    </>
  );
}
