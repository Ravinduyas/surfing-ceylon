import { useEffect, useRef, useState } from 'react';
import { api, formData } from '../lib/api';

export default function Login({ onSignedIn }) {
  const [error, setError] = useState('');
  const email = useRef(null);
  useEffect(() => { email.current?.focus(); }, []);

  function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = formData(form);
    setError('');
    api('POST', '/api/admin/login', { email: f.email, password: f.password })
      .then((r) => { form.reset(); onSignedIn(r.admin); })
      .catch((x) => setError(x.message));
  }

  return (
    <main className="login">
      <div className="login-box">
        <p className="script">Surfing Ceylon</p>
        <h1 className="mega red rough">Booking<br />desk</h1>
        <form className="spec form" onSubmit={submit}>
          <label>Email<input ref={email} name="email" type="email" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <p className="form-error" role="alert" hidden={!error}>{error}</p>
          <button className="btn btn-red" type="submit">Sign in</button>
        </form>
      </div>
    </main>
  );
}
