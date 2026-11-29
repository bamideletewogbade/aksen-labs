'use client';

import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Reveal } from './agency-motion';
import { journey } from '@/lib/agency-content';

/**
 * The homepage opening, built on the identity adopted 26 November 2026:
 * "we look after how customers find you, reach you and buy from you, and start
 * with the one place you lose the most customers".
 *
 * Since 29 Nov 2026 the headline moves with the card, at the founder's
 * request. "More customers from" stays put and its ending names the demand an
 * owner already has at the stage the card is showing: the people searching,
 * the messages on their phone, the orders in their chats, the money spent on
 * adverts. The lead's first sentence follows the same stage. All four
 * versions sit in one grid cell, so the tallest sets the height and the
 * buttons below never jump. A screen reader hears the steady line, "the
 * demand you already have", instead of a heading that changes every seven
 * seconds.
 *
 * The card on the right is the argument in motion: one
 * buyer travels the journey, slips away at one stage, the fix appears, and the
 * buyer carries on to the end. Each stage also says what a person still decides,
 * because "AI prepares, a person decides" is the line the company turns on.
 *
 * The rows are equal height on purpose. The progress line has to stop on a
 * node, and with fixed rows node i sits at i/3 of the line, so no measuring.
 */

const stages = journey;

// Beats inside one stage: buyer travels in, slips away, fix lands, buyer kept.
const BEATS = [700, 1900, 3000];
const HOLD = 3200;

function subscribeMotion(callback: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function JourneyHero() {
  const [active, setActive] = useState(1);
  const [phase, setPhase] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [manualLock, setManualLock] = useState(false);
  const [held, setHeld] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  const reduced = useSyncExternalStore(
    subscribeMotion,
    getReducedMotion,
    () => false,
  );
  const beat = reduced ? 3 : phase;

  // Hovering or focusing the card holds the current stage so it can be read.
  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    const hold = () => setHeld(true);
    const release = () => setHeld(false);
    const focusOut = (event: FocusEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) setHeld(false);
    };
    node.addEventListener('pointerenter', hold);
    node.addEventListener('pointerleave', release);
    node.addEventListener('focusin', hold);
    node.addEventListener('focusout', focusOut);
    return () => {
      node.removeEventListener('pointerenter', hold);
      node.removeEventListener('pointerleave', release);
      node.removeEventListener('focusin', hold);
      node.removeEventListener('focusout', focusOut);
    };
  }, []);

  useEffect(() => {
    if (reduced) return;
    const timers = BEATS.map((ms, i) =>
      window.setTimeout(() => setPhase(i + 1), ms),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [active, runKey, reduced]);

  useEffect(() => {
    if (reduced || manualLock || held || beat < 3) return;
    const next = window.setTimeout(() => {
      setPhase(0);
      setActive((i) => (i + 1) % stages.length);
    }, HOLD);
    return () => window.clearTimeout(next);
  }, [reduced, manualLock, held, beat, active]);

  const choose = (index: number) => {
    setManualLock(true);
    setPhase(0);
    setActive(index);
    setRunKey((k) => k + 1);
  };

  const stage = stages[active];
  // The buyer stops on the leaking stage, then carries on once it is fixed.
  // The rail runs from the first stage to the bottom edge, so stage i sits at
  // i / (n - 0.5) of it and the end of the rail is "kept".
  const fill = beat >= 3 ? 1 : active / (stages.length - 0.5);
  const nodeState = (index: number) => {
    if (index !== active) return index < active ? 'is-passed' : '';
    if (beat >= 2) return 'is-fixed';
    if (beat >= 1) return 'is-leaking';
    return 'is-current';
  };

  return (
    <section className="jh" aria-labelledby="home-title">
      <div className="jh-backdrop" aria-hidden="true" />

      <div className="agency-container jh-inner">
        <div className="jh-grid">
          <div className="jh-copy">
            <Reveal>
              <p className="agency-eyebrow jh-eyebrow">
                FOR BUSINESSES THAT SELL ON WHATSAPP, INSTAGRAM &amp; THE WEB
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h1 id="home-title" className="jh-title jh-title-live">
                More customers from{' '}
                <span className="sr-only">the demand you already have.</span>
                <span className="jh-rotor" aria-hidden="true">
                  {stages.map((item, index) => (
                    <span
                      key={item.id}
                      className={index === active ? 'is-on' : ''}
                    >
                      <em>{item.heroEnd}</em>
                    </span>
                  ))}
                </span>
              </h1>
            </Reveal>

            <Reveal delay={110}>
              <div className="jh-lead jh-lead-live">
                <span className="sr-only">
                  We look after how customers find you, reach you and buy from
                  you.
                </span>
                <span className="jh-rotor" aria-hidden="true">
                  {stages.map((item, index) => (
                    <span
                      key={item.id}
                      className={index === active ? 'is-on' : ''}
                    >
                      {item.heroLead}
                    </span>
                  ))}
                </span>{' '}
                We start with the one place you are losing the most customers,
                and fix that first.
              </div>
            </Reveal>

            <Reveal delay={150}>
              <div className="agency-actions jh-actions">
                <Link className="agency-button" href="/agent-mapper">
                  Find my biggest leak (free){' '}
                  <ArrowUpRight size={18} strokeWidth={1.75} />
                </Link>
                <Link className="agency-text-link" href="#one-enquiry">
                  See how it works <ArrowDown size={16} strokeWidth={1.75} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={190}>
              <p className="jh-tagline" aria-label="Found. Trusted. Chosen.">
                <span>Found.</span>
                <span>Trusted.</span>
                <span>Chosen.</span>
              </p>
            </Reveal>
          </div>

          <Reveal delay={90} direction="none" className="jh-stage">
            <section
              ref={cardRef}
              className="jh-card"
              aria-label="A customer's journey, with one leak found and fixed"
            >
              <div className="jh-card-top">
                <span className="jh-card-brand">
                  <span className="jh-live" aria-hidden="true" />
                  ONE BUYER&apos;S JOURNEY
                </span>
                <span className="jh-card-meta">
                  <span className="jh-sample">Sample</span>
                  <button
                    type="button"
                    className="jh-replay"
                    onClick={() => choose(active)}
                    aria-label="Replay this stage"
                    title="Replay"
                  >
                    <RotateCcw
                      size={13}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                </span>
              </div>

              <div
                className="jh-track"
                role="tablist"
                aria-label="Stages of the customer journey"
                aria-orientation="vertical"
              >
                <span className="jh-line" aria-hidden="true">
                  <span
                    className="jh-line-fill"
                    style={{ transform: `scaleY(${fill})` }}
                  />
                  <span
                    className={`jh-buyer ${beat === 1 ? 'is-slipping' : ''}`}
                    style={{ top: `${fill * 100}%` }}
                  />
                </span>
                {stages.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`jh-tab-${item.id}`}
                    aria-selected={index === active}
                    aria-controls="jh-detail"
                    className={`jh-step ${nodeState(index)} ${
                      index === active ? 'is-active' : ''
                    }`}
                    onClick={() => choose(index)}
                  >
                    <span className="jh-node" aria-hidden="true">
                      {index === active && beat >= 2 ? (
                        <Check size={12} strokeWidth={2.4} />
                      ) : index === active && beat === 1 ? (
                        '!'
                      ) : (
                        `0${index + 1}`
                      )}
                    </span>
                    <span className="jh-step-text">
                      <strong>{item.name}</strong>
                      <small>{item.question}</small>
                    </span>
                  </button>
                ))}
              </div>

              <div
                id="jh-detail"
                role="tabpanel"
                aria-labelledby={`jh-tab-${stage.id}`}
                aria-live="polite"
                className="jh-detail"
                key={`${stage.id}-${runKey}`}
              >
                <div className={`jh-row is-leak ${beat >= 1 ? 'is-on' : ''}`}>
                  <span>Where buyers slip away</span>
                  <p>{stage.leak}</p>
                </div>
                <div className={`jh-row is-fix ${beat >= 2 ? 'is-on' : ''}`}>
                  <span>The first fix</span>
                  <p>{stage.fix}</p>
                </div>
                <div className={`jh-row is-decide ${beat >= 2 ? 'is-on' : ''}`}>
                  <span>You still decide</span>
                  <p>{stage.decide}</p>
                </div>
              </div>

              <p className={`jh-result ${beat >= 3 ? 'is-on' : ''}`}>
                <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                Buyer kept, and counted in next month&apos;s numbers.
              </p>
            </section>
          </Reveal>
        </div>

        <div className="jh-foot">
          <ul className="jh-facts" aria-label="Who we work with">
            <li>Free first assessment</li>
            <li>Shops &amp; retail</li>
            <li>Hotels &amp; stays</li>
            <li>Schools &amp; edu-consultancies</li>
            <li>Service businesses</li>
          </ul>
          <Link className="jh-scroll" href="#one-team">
            <span>Why one team</span>
            <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
