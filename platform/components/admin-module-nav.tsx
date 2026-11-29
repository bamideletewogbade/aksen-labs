'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { moduleForPath, routeMatches } from '@/lib/admin-navigation';

export function AdminModuleNav() {
  const pathname = usePathname();
  // Same as the sidebar: the tab clicked shows as current straight away, and
  // the real path takes over once the page arrives.
  const [pending, setPending] = useState<{ from: string; href: string }>();
  const strip = useRef<HTMLDivElement>(null);
  const section = moduleForPath(pathname);
  const active = !section?.pages.length
    ? undefined
    : pending?.from === pathname
      ? pending
      : [...section.pages]
          .sort((a, b) => b.href.length - a.href.length)
          .find((page) => routeMatches(pathname, page.href));

  // On a phone the tabs are one row that scrolls sideways, which saves the
  // second row they used to wrap onto. Two things keep the hidden ones from
  // being simply not there, the reason wrapping was chosen in September: the
  // current tab is scrolled into view, and the edge that has more fades out
  // (data-more), so the row visibly continues. Both are no-ops when the row
  // fits, which is always on a desktop.
  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    const mark = () => {
      const end = row.scrollLeft + row.clientWidth < row.scrollWidth - 4;
      const start = row.scrollLeft > 4;
      row.dataset.more =
        end && start ? 'both' : end ? 'end' : start ? 'start' : '';
    };
    const current = row.querySelector<HTMLElement>('[aria-current="page"]');
    if (current && row.scrollWidth > row.clientWidth) {
      row.scrollLeft =
        current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
    }
    mark();
    row.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
    return () => {
      row.removeEventListener('scroll', mark);
      window.removeEventListener('resize', mark);
    };
  }, [pathname]);

  if (!section?.pages.length) return null;
  return (
    <nav className="admin-module-nav" aria-label={`${section.label} pages`}>
      <span>{section.label}</span>
      <div ref={strip}>
        {section.pages.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            prefetch={false}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey)
                setPending({ from: pathname, href: page.href });
            }}
            aria-current={active?.href === page.href ? 'page' : undefined}
          >
            {page.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
