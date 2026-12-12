'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import NavLinks from './NavLinks';
import PageLink from './PageLink';
import { BASE } from '@/lib/pages';

// Side rail, top header and the full-screen menu.
export default function Chrome({ bookButton = true }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const btn = useRef(null);
  const close = useRef(null);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (open) close.current?.focus(); }, [open]);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  return (
    <>
      <aside className="rail">
        <button ref={btn} className="rail-btn" aria-label="Open menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
        </button>
        <nav className="rail-nav" aria-label="Pages"><NavLinks /></nav>
      </aside>
      <header className="top">
        <PageLink className="logo" href="/" aria-label="Surfing Ceylon, home">
          <span className="logo-name">Surfing Ceylon</span>
          <span className="logo-sub">Surf Camp · Sri Lanka</span>
        </PageLink>
        {bookButton && <a className="btn btn-red" href={BASE + "/book"} target="_blank" rel="noopener">Book now</a>}
      </header>
      <nav className={'menu' + (open ? ' open' : '')} id="menu" aria-label="Menu">
        <button ref={close} className="menu-close" aria-label="Close menu" onClick={() => { setOpen(false); btn.current?.focus(); }}>Close ✕</button>
        <NavLinks />
        <p className="script">Weligama Bay, south coast</p>
      </nav>
    </>
  );
}
