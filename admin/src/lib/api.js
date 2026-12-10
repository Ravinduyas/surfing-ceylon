// Calls the booking API on the same address. The session is an HttpOnly cookie;
// every admin call carries X-SC-Admin, which the backend requires for changes.
let onSignedOut = () => {};
export function whenSignedOut(fn) { onSignedOut = fn; }

export async function api(method, path, data) {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: { 'X-SC-Admin': '1', ...(data ? { 'Content-Type': 'application/json' } : {}) },
    body: data ? JSON.stringify(data) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/api/admin/login') {
    onSignedOut();
    throw new Error('Please sign in again.');
  }
  if (!res.ok) throw new Error(json.error || 'Something went wrong.');
  return json;
}

// read a form into a plain object; inputs marked data-num become numbers
export function formData(form) {
  const out = {};
  for (const f of form.querySelectorAll('input, select, textarea')) {
    if (!f.name) continue;
    if (f.type === 'checkbox') out[f.name] = f.checked;
    else out[f.name] = f.hasAttribute('data-num') ? (f.value === '' ? '' : Number(f.value)) : f.value;
  }
  return out;
}
