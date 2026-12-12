'use client';
import { usePathname } from 'next/navigation';
import { PAGES, pageIndex } from '@/lib/pages';
import PageLink from './PageLink';

export default function NavLinks({ onPick }) {
  const here = pageIndex(usePathname());
  return PAGES.map((p, i) => (
    <PageLink key={p.id} href={p.href} aria-current={i === here ? 'page' : undefined} onClick={onPick}>
      {p.label}
    </PageLink>
  ));
}
