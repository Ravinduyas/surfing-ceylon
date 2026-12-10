'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { pageIndex } from '@/lib/pages';

// Things that happen each time a page arrives:
//  - page slide: the new page pans in (from the left when going back to an earlier page)
//  - the page number bottom right rolls from the last page's number to this one
//  - blocks reveal as they scroll into view
//  - a click anywhere on a package card opens the booking page for it
const REVEAL =
  'main .mega, main .display, main .script, main .spec, main .print, main .spot-row, main .splat, ' +
  'main .lineup li, main .faq, main .prose, main .copy > p, main .lead, main .ticks, main .price-list, ' +
  'main .contact-list, main .day, main .book-copy, main .book-actions, main .quiver-note, main .fine, main .spots-more';

const two = (n) => (n < 10 ? '0' : '') + n;

export default function Motion() {
  const pathname = usePathname();
  const here = pageIndex(pathname);
  const prev = useRef(null);                              // the page we were on: { path, index }
  const [from, setFrom] = useState(-1);

  // page slide (before paint, so the new page never shows in place first)
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = prev.current;
    if (before && before.path === pathname) return;       // same page (effects can run twice in development)
    prev.current = { path: pathname, index: here };
    const last = before ? before.index : null;
    const arrived = before !== null || root.classList.contains('leaving');
    if (!arrived) return;
    setFrom(last === null ? -1 : last);
    root.classList.remove('leaving', 'to-right', 'enter', 'from-left');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    void root.offsetWidth;                                   // restart the animations
    root.classList.add('enter');
    if (last !== null && here < last) root.classList.add('from-left');
  }, [pathname, here]);

  // reveal on scroll
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    root.classList.add('js-anim');
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); seen.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll(REVEAL).forEach((el) => {
      if (el.closest('.hero, .page-hero') || el.parentElement.closest('.reveal')) return;   // heroes animate on load; no nesting
      el.classList.add('reveal');
      const i = [...el.parentElement.children].filter((c) => c.classList.contains('reveal')).length - 1;
      el.style.setProperty('--d', Math.min(i, 5) * 90 + 'ms');                            // siblings arrive one after another
      seen.observe(el);
    });
    return () => seen.disconnect();
  }, [pathname]);

  // package cards: the whole card is a link to the booking page
  useEffect(() => {
    const off = [];
    document.querySelectorAll('main .pack').forEach((card) => {
      const link = card.querySelector('a.btn[href*="/book"]');
      if (!link) return;
      card.classList.add('bookable');
      const click = (e) => { if (!e.target.closest('a')) link.click(); };
      card.addEventListener('click', click);
      off.push(() => card.removeEventListener('click', click));
    });
    return () => off.forEach((f) => f());
  }, [pathname]);

  const back = from > here;
  const nums = back ? [two(here + 1), two(from + 1)] : [two(from + 1), two(here + 1)];
  return (
    <div className="pager" aria-hidden="true">
      *<span key={pathname} className={'pager-roll' + (back ? ' down' : '')}><i>{nums[0]}</i><i>{nums[1]}</i></span>
    </div>
  );
}
