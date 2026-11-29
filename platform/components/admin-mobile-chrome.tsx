'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  FilePenLine,
  FolderPlus,
  Kanban,
  LayoutGrid,
  LogOut,
  Package,
  Plus,
  Receipt,
  Search,
  Settings2,
  UserPlus,
  WifiOff,
  X,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  adminModules,
  moduleForPath,
  routeMatches,
} from '@/lib/admin-navigation';

/**
 * The workspace on a phone.
 *
 * The desktop sidebar, squeezed, put the only way around behind a Menu button
 * in the top corner: out of reach of a thumb, and two taps for every move. A
 * phone is used one-handed between other things, often in Lagos traffic on
 * mobile data, so this draws what a phone app would:
 *
 * - A tab bar at the bottom for the four daily screens, with the quick-add
 *   button in the middle, where the thumb already is.
 * - A slim top bar that names where you are and slides away while you read
 *   down a list, then comes back the moment you scroll up.
 * - "More" opens a sheet for Marketing, Company and Settings, which are weekly
 *   jobs rather than daily ones.
 *
 * Hidden by CSS above 760px, where the sidebar does this job. Everything is a
 * plain link, so it still works before hydration and on a slow connection.
 */

const dailyIcons = {
  '/admin': Activity,
  '/admin/pipeline': Kanban,
  '/admin/projects': BriefcaseBusiness,
  '/admin/money': Receipt,
} as const;
const moreIcons = {
  articles: BookOpen,
  portfolio: Package,
  settings: Settings2,
} as const;

// Each one lands on a form that already exists. The hash picks the tab, the
// same addresses the home screen already links to.
const quickAdds = [
  {
    href: '/admin/pipeline#add',
    label: 'Add an enquiry',
    note: 'Someone you met, called or messaged',
    icon: UserPlus,
  },
  {
    href: '/admin/projects#add-project',
    label: 'New project',
    note: 'Client work with a next step',
    icon: FolderPlus,
  },
  {
    href: '/admin/operations',
    label: 'Prepare a draft',
    note: 'A reply, recap or proposal to check',
    icon: FilePenLine,
  },
  {
    href: '/admin/prospects',
    label: 'Find prospects',
    note: 'Search a market for businesses to approach',
    icon: Search,
  },
] as const;

const daily = adminModules.filter((m) => m.group === 'Daily work');
const weekly = adminModules.filter((m) => m.group !== 'Daily work');

// The browser's own idea of the connection, read without an effect.
const subscribeOnline = (callback: () => void) => {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
};
const readOnline = () => navigator.onLine;

export function AdminMobileChrome({
  name,
  signOutPath,
}: {
  name: string;
  signOutPath: string;
}) {
  const pathname = usePathname();
  const [sheet, setSheet] = useState<'add' | 'more' | null>(null);
  // As in the sidebar: the tab tapped lights at once, and the real path takes
  // over when the page arrives, so a slow server never reads as a missed tap.
  const [pending, setPending] = useState<{ from: string; href: string }>();
  const online = useSyncExternalStore(subscribeOnline, readOnline, () => true);

  const section = moduleForPath(pathname);
  const page = section?.pages.find((p) => routeMatches(pathname, p.href));
  const activeHref = pending?.from === pathname ? pending.href : section?.href;

  // The top bar steps out of the way while reading down, and returns on any
  // scroll up. Written to the document element, not React state, so a scroll
  // never re-renders the page.
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 64) root.dataset.chrome = 'shown';
        else if (y > last + 6) root.dataset.chrome = 'hidden';
        else if (y < last - 6) root.dataset.chrome = 'shown';
        last = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      delete root.dataset.chrome;
    };
  }, []);

  // A new page starts with the bar showing.
  useEffect(() => {
    document.documentElement.dataset.chrome = 'shown';
  }, [pathname]);

  const close = () => setSheet(null);

  return (
    <>
      <header className="admin-topbar">
        <Link
          href="/admin"
          prefetch={false}
          className="admin-topbar-mark"
          aria-label="Today"
        >
          a
        </Link>
        <div className="admin-topbar-title">
          <small>{page ? section?.label : 'Aksen workspace'}</small>
          <strong>{page?.label ?? section?.label ?? 'Workspace'}</strong>
        </div>
        {!online && (
          // Said before a save fails, not after: on mobile data the signal
          // drops often enough that a silent failed save is the likely loss.
          <output className="admin-topbar-offline">
            <WifiOff size={14} aria-hidden="true" /> Offline
          </output>
        )}
        <button
          type="button"
          className="admin-topbar-more"
          aria-haspopup="dialog"
          aria-expanded={sheet === 'more'}
          onClick={() => setSheet('more')}
        >
          <LayoutGrid size={18} aria-hidden="true" />
          <span>More</span>
        </button>
      </header>

      <nav className="admin-tabbar" aria-label="Daily work">
        {daily.slice(0, 2).map((m) => (
          <TabLink
            key={m.href}
            href={m.href as keyof typeof dailyIcons}
            label={m.label}
            active={activeHref === m.href}
            pathname={pathname}
            onGo={(href) => setPending({ from: pathname, href })}
          />
        ))}
        <button
          type="button"
          className="admin-tabbar-add"
          aria-haspopup="dialog"
          aria-expanded={sheet === 'add'}
          onClick={() => setSheet('add')}
        >
          <span>
            <Plus size={24} strokeWidth={2.4} aria-hidden="true" />
          </span>
          <small>Add</small>
        </button>
        {daily.slice(2).map((m) => (
          <TabLink
            key={m.href}
            href={m.href as keyof typeof dailyIcons}
            label={m.label}
            active={activeHref === m.href}
            pathname={pathname}
            onGo={(href) => setPending({ from: pathname, href })}
          />
        ))}
      </nav>

      <Sheet open={sheet === 'add'} onClose={close} title="Add something">
        <ul className="admin-sheet-actions">
          {quickAdds.map(({ href, label, note, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                onClick={(event) => {
                  close();
                  // Next does not fire hashchange when only the hash moves,
                  // so the tabs on this same page would never hear about it.
                  const [path, hash] = href.split('#');
                  if (hash && path === pathname) {
                    event.preventDefault();
                    window.location.hash = hash;
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                <span className="admin-sheet-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span>
                  <strong>{label}</strong>
                  <small>{note}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet open={sheet === 'more'} onClose={close} title="Everything else">
        {weekly.map((m) => {
          const Icon = moreIcons[m.icon as keyof typeof moreIcons] ?? Package;
          return (
            <section key={m.href} className="admin-sheet-group">
              <h3>
                <Icon size={16} aria-hidden="true" /> {m.label}
              </h3>
              <div>
                {m.pages.map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    prefetch={false}
                    onClick={close}
                    aria-current={
                      routeMatches(pathname, p.href) ? 'page' : undefined
                    }
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
        <div className="admin-sheet-footer">
          <div className="admin-sheet-me">
            <span className="admin-sheet-avatar" aria-hidden="true">
              {name.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>{name}</strong>
              <Link href="/admin/settings" prefetch={false} onClick={close}>
                Edit profile
              </Link>
            </span>
          </div>
          <Link href="/" className="admin-sheet-site" onClick={close}>
            Website <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <a href={signOutPath} className="admin-sheet-signout">
            <LogOut size={14} aria-hidden="true" /> Sign out
          </a>
        </div>
      </Sheet>
    </>
  );
}

function TabLink({
  href,
  label,
  active,
  pathname,
  onGo,
}: {
  href: keyof typeof dailyIcons;
  label: string;
  active: boolean;
  pathname: string;
  onGo: (href: string) => void;
}) {
  const Icon = dailyIcons[href];
  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={active ? 'page' : undefined}
      onClick={(event) => {
        // Tapping the tab you are already on goes back to the top, as it does
        // in every phone app. On a long list that is the way home.
        if (pathname === href) {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        onGo(href);
      }}
    >
      <Icon size={21} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

/**
 * A bottom sheet on the native <dialog>: focus stays inside, Escape and the
 * back gesture close it, and the page behind cannot be scrolled or tapped.
 * Dragging the handle down closes it too, which is what a thumb tries first.
 */
function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ start: number; dy: number } | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // A tap on the dimmed backdrop lands on the dialog element itself, never on
  // its contents. Escape is already handled by the dialog; this is the mouse
  // and touch equivalent, so it is attached here rather than as a JSX click
  // handler that would claim the dialog is a button.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) onClose();
    };
    dialog.addEventListener('click', onBackdrop);
    return () => dialog.removeEventListener('click', onBackdrop);
  }, [onClose]);

  const onTouchStart = (event: React.TouchEvent) => {
    drag.current = { start: event.touches[0].clientY, dy: 0 };
  };
  const onTouchMove = (event: React.TouchEvent) => {
    if (!drag.current || !ref.current) return;
    const dy = Math.max(0, event.touches[0].clientY - drag.current.start);
    drag.current.dy = dy;
    ref.current.style.transform = `translateY(${dy}px)`;
  };
  const onTouchEnd = () => {
    const dialog = ref.current;
    if (!dialog || !drag.current) return;
    const far = drag.current.dy > 90;
    drag.current = null;
    dialog.style.transform = '';
    if (far) onClose();
  };

  return (
    <dialog
      ref={ref}
      className="admin-sheet"
      aria-label={title}
      onClose={onClose}
    >
      <div
        className="admin-sheet-head"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <span className="admin-sheet-grip" aria-hidden="true" />
        <h2>{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="admin-sheet-body">{children}</div>
    </dialog>
  );
}
