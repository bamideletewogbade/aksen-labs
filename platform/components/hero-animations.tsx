'use client';

import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Reveal } from './agency-motion';

/**
 * Full-viewport hero with a fixed, unmistakable value proposition on the left
 * and a live, step-by-step desk simulation on the right covering retail,
 * hospitality, education / edu-consultancies, and owner-escalated exceptions.
 *
 * The headline never moves. The motion lives inside the desk preview, where a
 * visitor watches a real-world enquiry arrive, sees the desk check the
 * business's rules in real time, and sees what runs on its own vs what hands
 * over to a person.
 */

type ScenarioMode = 'auto' | 'handoff';

interface RuleCheck {
  label: string;
  ok: boolean;
}

interface DeskScenario {
  id: string;
  tab: string;
  sector: string;
  channel: string;
  senderLabel: string;
  customer: string;
  checks: RuleCheck[];
  reply: string;
  mode: ScenarioMode;
  statusLabel: string;
  outcomeTitle: string;
  outcomeDetail: string;
}

const scenarios: DeskScenario[] = [
  {
    id: 'retail',
    tab: 'Retail',
    sector: 'Sample · Online shop',
    channel: 'WhatsApp · 9:04 PM',
    senderLabel: 'Customer',
    customer:
      'Hi, do you have the 5L shea butter in stock? How much with delivery to my area?',
    checks: [
      { label: 'Price list', ok: true },
      { label: 'Delivery fee', ok: true },
      { label: 'Payment link', ok: true },
    ],
    reply:
      'Yes, it is in stock at ₦48,000. Local delivery is ₦3,500 (₦51,500 total). Reply with your name, address and phone number and I will send your payment link.',
    mode: 'auto',
    statusLabel: 'Runs on its own',
    outcomeTitle: 'Order #1042 logged · Payment confirmed',
    outcomeDetail:
      'Price came from your catalogue, payment was confirmed automatically, and the order sits ready in your shop admin.',
  },
  {
    id: 'hotels',
    tab: 'Hotels',
    sector: 'Sample · Hotel & stays',
    channel: 'Website & WhatsApp · 10:12 PM',
    senderLabel: 'Guest',
    customer:
      'Do you have a double room free Friday to Sunday for two guests, with airport pickup?',
    checks: [
      { label: 'Room rates', ok: true },
      { label: 'Stay dates', ok: true },
      { label: 'Reception log', ok: true },
    ],
    reply:
      'Standard double rooms are ₦85,000 per night with breakfast included, and airport pickup is ₦25,000. I have saved your dates and contact details so reception can confirm your booking.',
    mode: 'auto',
    statusLabel: 'Logged for front desk',
    outcomeTitle: 'Booking request saved for next shift',
    outcomeDetail:
      'Dates, guest count, pickup request and phone number captured in one place before reception arrives.',
  },
  {
    id: 'education',
    tab: 'Education',
    sector: 'Sample · School & EduConsult',
    channel: 'WhatsApp · 8:40 PM',
    senderLabel: 'Applicant',
    customer:
      'Hi, what are the requirements and tuition range for UK September masters admissions?',
    checks: [
      { label: 'Approved guide', ok: true },
      { label: 'Intake dates', ok: true },
      { label: 'Lead intake', ok: true },
    ],
    reply:
      'September intake requires your degree transcript, CV and passport page, with tuition typically from £14,000. Share your preferred course and budget and I will book a review with an advisor.',
    mode: 'auto',
    statusLabel: 'Qualified for advisor',
    outcomeTitle: 'Student brief & documents logged',
    outcomeDetail:
      'Common questions answered from your approved guide; your counsellor starts the call with a complete profile.',
  },
  {
    id: 'exceptions',
    tab: 'Exceptions',
    sector: 'Sample · Any business',
    channel: 'WhatsApp · 9:18 PM',
    senderLabel: 'Client',
    customer:
      'Can we get a 20% group discount if we book 15 slots and need everything ready by Friday 8 AM?',
    checks: [
      { label: 'Custom discount', ok: false },
      { label: 'Unlisted deadline', ok: false },
      { label: 'Notify owner', ok: true },
    ],
    reply:
      'I have noted 15 slots for Friday 8 AM. Group discounts and tight deadlines need a person to confirm, so I have sent your full details straight to the team now.',
    mode: 'handoff',
    statusLabel: 'Comes to you',
    outcomeTitle: 'Waiting for owner decision',
    outcomeDetail:
      'No invented discount and no unapproved promise. You wake up with the full brief ready to quote.',
  },
];

function subscribeMotion(callback: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [manualLock, setManualLock] = useState(false);
  const [hovered, setHovered] = useState(false);
  const deskRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = deskRef.current;
    if (!node) return;
    const enter = () => setHovered(true);
    const leave = () => setHovered(false);
    const focusOut = (event: FocusEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) {
        setHovered(false);
      }
    };
    node.addEventListener('pointerenter', enter);
    node.addEventListener('pointerleave', leave);
    node.addEventListener('focusin', enter);
    node.addEventListener('focusout', focusOut);
    return () => {
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointerleave', leave);
      node.removeEventListener('focusin', enter);
      node.removeEventListener('focusout', focusOut);
    };
  }, []);

  const reduced = useSyncExternalStore(
    subscribeMotion,
    getReducedMotion,
    () => false,
  );

  // When reduced motion is on, show the completed state immediately.
  const effectivePhase = reduced ? 3 : phase;

  useEffect(() => {
    if (reduced) return;

    const t1 = window.setTimeout(() => setPhase(1), 650);
    const t2 = window.setTimeout(() => setPhase(2), 1550);
    const t3 = window.setTimeout(() => setPhase(3), 2400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [activeIndex, runKey, reduced]);

  // Gently cycle through industries so the desk feels alive until the visitor
  // clicks a tab or hovers over the card.
  useEffect(() => {
    if (reduced || manualLock || hovered || effectivePhase < 3) return;
    const nextTimer = window.setTimeout(() => {
      setPhase(0);
      setActiveIndex((prev) => (prev + 1) % scenarios.length);
    }, 4800);
    return () => window.clearTimeout(nextTimer);
  }, [reduced, manualLock, hovered, effectivePhase, activeIndex]);

  const scenario = scenarios[activeIndex];

  const selectScenario = (index: number) => {
    setManualLock(true);
    setPhase(0);
    setActiveIndex(index);
    setRunKey((k) => k + 1);
  };

  const replayCurrent = () => {
    setManualLock(true);
    setPhase(0);
    setRunKey((k) => k + 1);
  };

  return (
    <section className="hero-v2" aria-labelledby="home-title">
      <div className="hero-v2-backdrop" aria-hidden="true" />

      <div className="agency-container hero-v2-inner">
        <div className="hero-v2-grid">
          <div className="hero-v2-copy">
            <Reveal>
              <p className="agency-eyebrow">
                WEBSITES · WHATSAPP DESKS · BUSINESS SYSTEMS
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h1 id="home-title" className="hero-v2-title">
                Websites, admin systems and WhatsApp desks
                <br />
                <em>built to run your daily work.</em>
              </h1>
            </Reveal>

            <Reveal delay={110}>
              <p className="hero-v2-lead">
                We build websites with full admin backends, automated WhatsApp
                desks and custom internal tools for growing businesses. Routine
                enquiries, bookings and orders run from your own rules, and
                anything unusual comes straight to you.
              </p>
            </Reveal>

            <Reveal delay={150}>
              <div className="agency-actions hero-v2-actions">
                <Link className="agency-button" href="/agent-mapper">
                  Book a free assessment{' '}
                  <ArrowUpRight size={18} strokeWidth={1.75} />
                </Link>
                <Link className="agency-text-link" href="#one-enquiry">
                  Watch a full enquiry{' '}
                  <ArrowDown size={16} strokeWidth={1.75} />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal delay={90} direction="none" className="hero-v2-stage">
            <section
              ref={deskRef}
              className="hero-v2-desk"
              aria-label="Live desk simulation across industries"
            >
              <div className="hero-v2-desk-top">
                <span className="hero-v2-desk-brand">
                  <span className="hero-v2-dot" aria-hidden="true" />
                  LIVE DESK PREVIEW
                </span>
                <div className="hero-v2-desk-meta">
                  <span className="hero-v2-fictional">{scenario.sector}</span>
                  <button
                    type="button"
                    className="hero-v2-replay"
                    onClick={replayCurrent}
                    aria-label="Replay this scenario"
                    title="Replay scenario"
                  >
                    <RotateCcw
                      size={13}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <div
                className="hero-v2-tabs hero-v2-tabs-4"
                role="tablist"
                aria-label="Choose an industry example"
              >
                {scenarios.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={index === activeIndex}
                    className={index === activeIndex ? 'is-active' : ''}
                    onClick={() => selectScenario(index)}
                  >
                    <span>{item.tab}</span>
                    {index === activeIndex &&
                      !reduced &&
                      !manualLock &&
                      !hovered &&
                      effectivePhase === 3 && (
                        <span
                          key={`${activeIndex}-${runKey}`}
                          className="hero-v2-tab-progress"
                          aria-hidden="true"
                        />
                      )}
                  </button>
                ))}
              </div>

              <div
                className="hero-v2-thread"
                key={`${scenario.id}-${runKey}`}
                aria-live="polite"
              >
                {/* Beat 0: Enquiry lands */}
                <div className="hero-v2-bubble is-customer is-visible">
                  <span className="hero-v2-bubble-meta">
                    {scenario.senderLabel} · {scenario.channel}
                  </span>
                  <p>{scenario.customer}</p>
                </div>

                {/* Beat 1: Desk checks business rules in real time */}
                <div
                  className={`hero-v2-checks ${
                    effectivePhase >= 1 ? 'is-visible' : ''
                  }`}
                >
                  <span className="hero-v2-checks-label">
                    {effectivePhase < 2
                      ? 'Checking your rules'
                      : 'Rules checked'}
                  </span>
                  <div className="hero-v2-check-pills">
                    {scenario.checks.map((check) => (
                      <span
                        key={check.label}
                        className={`hero-v2-check-pill ${
                          check.ok ? 'is-ok' : 'is-flag'
                        }`}
                      >
                        {check.ok ? (
                          <Check
                            size={11}
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                        ) : (
                          <span aria-hidden="true">!</span>
                        )}
                        {check.label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Beat 2: Desk reply appears */}
                <div
                  className={`hero-v2-bubble is-agent ${
                    effectivePhase >= 2 ? 'is-visible' : ''
                  }`}
                >
                  <span className="hero-v2-bubble-meta">
                    Your desk · Inside your rules
                  </span>
                  <p>{scenario.reply}</p>
                </div>

                {/* Beat 3: Outcome logged or handed to owner */}
                <div
                  className={`hero-v2-outcome ${
                    scenario.mode === 'handoff' ? 'is-handoff' : 'is-auto'
                  } ${effectivePhase >= 3 ? 'is-visible' : ''}`}
                >
                  <div className="hero-v2-outcome-head">
                    <span className="hero-v2-outcome-dot" aria-hidden="true" />
                    <span className="hero-v2-outcome-tag">
                      {scenario.statusLabel}
                    </span>
                  </div>
                  <strong>{scenario.outcomeTitle}</strong>
                  <p>{scenario.outcomeDetail}</p>
                </div>
              </div>
            </section>
          </Reveal>
        </div>

        <div className="hero-v2-foot">
          <ul className="hero-v2-facts" aria-label="Industries and delivery">
            <li>Shops &amp; retail</li>
            <li>Hotels &amp; hospitality</li>
            <li>Schools &amp; edu-consultancies</li>
            <li>Service teams anywhere</li>
          </ul>
          <Link className="hero-v2-scroll" href="#what-we-do">
            <span>What we build</span>
            <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
