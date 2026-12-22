'use client';
import { CONTACT_EMAIL } from '@/lib/pages';

// Opens the visitor's email app with the message filled in. No server needed.
export default function EnquiryForm() {
  function submit(e) {
    e.preventDefault();
    const f = e.currentTarget.elements;
    const body = ['Name: ' + f.name.value, 'Dates: ' + f.dates.value, 'Surf level: ' + f.level.value, '', f.message.value].join('\n');
    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent('Enquiry from ' + f.name.value) +
      '&body=' + encodeURIComponent(body);
  }

  return (
    <form
      className="spec enquiry"
      id="enquiry"
      toolname="send_camp_enquiry"
      tooldescription="Prepare an email enquiry to Surfing Ceylon surf camp in Weligama, Sri Lanka with your name, preferred travel dates, surf experience level, and message."
      onSubmit={submit}
    >
      <h3>Send a message</h3>
      <p className="stat-sub">This opens your email app with the details filled in</p>
      <label>Your name
        <input
          type="text"
          name="name"
          autoComplete="name"
          required
          toolparamtitle="Your name"
          toolparamdescription="Full name of the guest sending the enquiry"
        />
      </label>
      <label>When would you like to come?
        <input
          type="text"
          name="dates"
          placeholder="For example, 10 to 17 January"
          toolparamtitle="Preferred dates"
          toolparamdescription="Preferred arrival and departure dates during the November to April season"
        />
      </label>
      <label>How much have you surfed?
        <select
          name="level"
          toolparamtitle="Surf experience level"
          toolparamdescription="Guest's current surfing experience level"
        >
          <option>Never</option>
          <option>A few lessons</option>
          <option>I can catch green waves</option>
          <option>I surf regularly</option>
        </select>
      </label>
      <label>Anything else
        <textarea
          name="message"
          rows="4"
          toolparamtitle="Additional message"
          toolparamdescription="Questions about rooms, coaching, dietary requirements, airport transfers, or group stays"
        ></textarea>
      </label>
      <button className="btn btn-red" type="submit">Write the email</button>
    </form>
  );
}
