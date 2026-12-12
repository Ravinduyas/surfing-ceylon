'use client';
import { useEffect, useRef } from 'react';

// "No beds" popup, in the site's fully-booked style.
export default function FullDialog({ open, onClose, onBack }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      className="full" ref={ref} aria-labelledby="fullTitle"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <button className="full-x" type="button" aria-label="Close" onClick={onClose}>✕</button>
      <p className="script">Sorry, the line-up is full</p>
      <h2 className="display red rough" id="fullTitle">Fully booked</h2>
      <p className="full-copy">Every room is taken for those dates. Try a different arrival day, or fewer surfers per booking.</p>
      <div className="book-actions">
        <button className="btn btn-red" type="button" onClick={onBack}>Change dates</button>
        <button className="btn btn-black" type="button" onClick={onClose}>Close</button>
      </div>
    </dialog>
  );
}
