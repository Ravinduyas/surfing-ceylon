import { useEffect, useRef, useState } from 'react';
import { STATUS } from '../lib/format';

export function Head({ script, title, children }) {
  return (
    <div className="head">
      <div>
        <p className="script">{script}</p>
        <h1 className="display rough">{title}</h1>
      </div>
      {children && <div className="head-actions">{children}</div>}
    </div>
  );
}

export const Chip = ({ status }) => <span className={'chip ' + status}>{STATUS[status] || status}</span>;

export const Empty = ({ children }) => <p className="empty">{children}</p>;

// A button that needs a second tap within 3 seconds. No browser dialogs.
export function ConfirmButton({ label, sure = 'Sure?', onConfirm, className = 'btn btn-line small' }) {
  const [armed, setArmed] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function click() {
    if (armed) { clearTimeout(timer.current); setArmed(false); onConfirm(); return; }
    setArmed(true);
    timer.current = setTimeout(() => setArmed(false), 3000);
  }
  return <button className={className} type="button" onClick={click}>{armed ? sure : label}</button>;
}

// A row that opens a booking, by click or Enter.
export function openProps(open) {
  return { onClick: open, onKeyDown: (e) => { if (e.key === 'Enter') open(); }, tabIndex: 0 };
}
