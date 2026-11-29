'use client';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AksenGuide } from '@/components/aksen-guide';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { Reveal } from './agency-motion';
// Four, down from six on 26 Nov 2026, one per question a buyer asks in order:
// what is it, does it work, what does it cost, can I trust you.
//
// What went where. Agents led the bar from 18 Oct as "what we do that software
// does not", but the identity adopted on 26 Nov says AI is how we work, not
// what we sell, so agents became the "Reach you" stage of What we do, and the
// live desk moved to See it work. Products & tools held the demos too, so the
// two merged there; Aksen Careers, which is for jobseekers, moved to About.
// Approach was the pricing stages told without prices, so it merged into
// Pricing. /agents still exists as the deep dive, linked from where it fits.
// 29 Nov 2026: See it work merged into What we do, and About became Contact.
// Three questions, three pages: what would you do for me, what does it cost,
// how do I reach you (and who will I be talking to).
const navItems = [
  { href: '/solutions', label: 'What we do' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/contact', label: 'Contact' },
];
function Wordmark() {
  return (
    <Link className="agency-wordmark" href="/" aria-label="Aksen Labs home">
      <span className="agency-mark" aria-hidden="true">
        a
      </span>
      <span>
        aksen<span className="agency-wordmark-labs">labs</span>
      </span>
    </Link>
  );
}
export function SiteNav() {
  const [openRoute, setOpenRoute] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const open = openRoute === path;
  const setOpen = (value: boolean) => setOpenRoute(value ? path : null);
  const toggle = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
    };
  }, []);
  // The opening scene sizes itself against the header, so publish the real height.
  // The bar shrinks once you scroll, so only the resting height is recorded.
  useEffect(() => {
    const measure = () => {
      const node = bar.current;
      if (!node || window.scrollY > 24) return;
      const height = Math.round(node.getBoundingClientRect().height);
      if (height > 0)
        document.documentElement.style.setProperty(
          '--site-nav-h',
          `${height}px`,
        );
    };
    const frame = requestAnimationFrame(measure);
    // The bar transitions back to its resting height over 250ms, and web fonts
    // can settle after first paint, so take a second reading.
    const later = window.setTimeout(measure, 400);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(later);
      window.removeEventListener('resize', measure);
    };
  }, [scrolled]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenRoute(null);
        toggle.current?.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 1061px)');
    const adapt = () => {
      if (wide.matches) setOpenRoute(null);
    };
    document.addEventListener('keydown', close);
    wide.addEventListener('change', adapt);
    return () => {
      document.removeEventListener('keydown', close);
      wide.removeEventListener('change', adapt);
    };
  }, [open]);
  const current = (href: string) =>
    path === href || path?.startsWith(`${href}/`);
  return (
    <>
      <Link className="agency-skip" href="#main-content">
        Skip to content
      </Link>
      <header
        ref={bar}
        className={`agency-header refresh-header ${path === '/' ? 'is-home' : ''} ${scrolled ? 'is-scrolled' : ''}`}
      >
        <nav
          className="agency-nav agency-container"
          aria-label="Main navigation"
        >
          <Wordmark />
          <div className="agency-nav-links">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current(item.href) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </div>
          {/* The action stays on the bar rather than moving into the menu: it is
              the only route to an enquiry, and a menu has to be opened first.
              On a narrow phone it carries a shorter label so it fits on one
              line and leaves the menu button its full target. */}
          <Link
            className="agency-nav-cta"
            href="/agent-mapper"
            aria-label="Find my biggest leak, free"
          >
            <span className="agency-nav-cta-long">Find my biggest leak</span>
            <span className="agency-nav-cta-short">Free check</span>
            <ArrowUpRight size={17} />
          </Link>
          <button
            ref={toggle}
            type="button"
            className="agency-menu-toggle"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="agency-mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </nav>
        {open && (
          <nav
            id="agency-mobile-nav"
            className="agency-mobile-nav"
            aria-label="Mobile navigation"
          >
            {navItems.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current(item.href) ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <span>0{i + 1}</span>
                {item.label}
                <ArrowUpRight size={18} />
              </Link>
            ))}
            <Link href="/agent-mapper" onClick={() => setOpen(false)}>
              <span>↗</span>Find my biggest leak (free)
              <ArrowUpRight size={18} />
            </Link>
          </nav>
        )}
      </header>
      <AksenGuide className={path === '/' ? 'is-over-hero' : ''} />
    </>
  );
}
export function SiteChrome() {
  return <SiteNav />;
}
export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer
      className={`agency-footer refresh-footer ${compact ? 'is-compact' : ''}`}
    >
      <div className="agency-container">
        {!compact && (
          <Reveal className="refresh-footer-invitation">
            <div>
              <p className="agency-eyebrow">FREE ASSESSMENT</p>
              <h2>
                Where are you
                <br />
                <em>losing customers?</em>
              </h2>
            </div>
            <Link href="/agent-mapper" className="refresh-footer-cta">
              <span>Find my biggest leak</span>
              <ArrowUpRight size={30} />
            </Link>
          </Reveal>
        )}
        <Reveal className="refresh-footer-middle" delay={60}>
          <Wordmark />
          <p>
            We look after how customers find you,
            <br />
            reach you and buy from you.
          </p>
          {/* The board sits here rather than in the main nav, which is kept
              short on purpose. This group is the "things you can do" list,
              and asking for something is one of them. */}
          <div>
            <Link href="/#one-enquiry">
              Follow one enquiry, start to finish <ArrowUpRight size={15} />
            </Link>
            <Link href="/solutions#capabilities">
              The screens you get <ArrowUpRight size={15} />
            </Link>
            <Link href="/agents">
              How our front desks work <ArrowUpRight size={15} />
            </Link>
            <Link href="/feedback">
              Ask for a feature <ArrowUpRight size={15} />
            </Link>
          </div>
        </Reveal>
        <div className="refresh-footer-bottom">
          <span>
            © {new Date().getFullYear()} Aksen Labs · Found. Trusted. Chosen.
            <WhatsAppLink className="is-footer" label="WhatsApp" showNumber />
          </span>
          <nav aria-label="Footer navigation">
            {navItems.map((item) => (
              <Link href={item.href} key={item.href}>
                {item.label}
              </Link>
            ))}
            <Link href="/blog">Blog</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
