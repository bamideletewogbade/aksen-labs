'use client';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

const GuidePanel = lazy(() =>
  import('@/components/aksen-guide-panel').then((module) => ({
    default: module.GuidePanel,
  })),
);

export function AksenGuide({ className = '' }: { className?: string }) {
  const [requested, setRequested] = useState(false);
  const [open, setOpen] = useState(false);
  // Fetched on intent so the panel is usually ready by the time it is clicked,
  // while a visitor who never reaches for it never downloads it at all.
  const preload = useCallback(() => setRequested(true), []);
  const overHero = className.includes('is-over-hero');
  const heroVisible = useHeroVisible(overHero);
  return (
    <>
      <button
        type="button"
        className={`aksen-guide-trigger ${className}${heroVisible ? ' is-hero-visible' : ''}`.trim()}
        aria-label="Open Ask Aksen support"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerEnter={preload}
        onFocus={preload}
        onClick={() => {
          setRequested(true);
          setOpen(true);
        }}
      >
        <span className="brand-signal" />
        <span>Ask Aksen</span>
      </button>
      {requested && (
        <Suspense fallback={null}>
          <GuidePanel open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  );
}

/**
 * Whether the home page's opening section is on screen. On a phone the
 * launcher sat on top of the hero's own copy and buttons, the first thing most
 * visitors see, so CSS hides it there until the visitor scrolls on. The hero
 * is found as the first section in main rather than by class, because its
 * markup is still being reworked.
 */
function useHeroVisible(enabled: boolean) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return;
    const hero = document.querySelector('main section');
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      // Counts as gone once less than a fifth of the screen is still hero.
      { rootMargin: '0px 0px -20% 0px' },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [enabled]);
  return visible;
}
