'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { pageIndex } from '@/lib/pages';

// A link to one of the site's pages. The current page pans out first, then the next
// one pans in (see <Motion>). Pages later in the menu slide in from the right.
export default function PageLink({ href, onClick, ...rest }) {
  const router = useRouter();
  const pathname = usePathname();

  function click(e) {
    if (onClick) onClick(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const to = pageIndex(href);
    if (to < 0) return;
    const here = pageIndex(pathname);
    e.preventDefault();
    if (to === here) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { router.push(href); return; }
    const root = document.documentElement;
    root.classList.remove('enter', 'from-left');
    root.classList.add('leaving');
    if (here >= 0 && to < here) root.classList.add('to-right');
    window.setTimeout(() => router.push(href), 210);
  }

  return <Link href={href} onClick={click} {...rest} />;
}
