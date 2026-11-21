'use client';

import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Hand,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Reveal } from './agency-motion';

/**
 * The hero states what Aksen Labs builds in one fixed headline, then proves how
 * it works in an interactive three-scenario desk beside it.
 *
 * Nothing auto-rotates under the reader. Visitors tap between a standard order,
 * a special request and a room booking to see the line this company turns on:
 * listed rules run on their own, and exceptions go straight to the owner.
 */

type ScenarioMode = 'auto' | 'handoff';

interface DeskScenario {
  id: string;
  tab: string;
  channel: string;
  time: string;
  customer: string;
  reply: string;
  mode: ScenarioMode;
  statusLabel: string;
  outcomeTitle: string;
  outcomeDetail: string;
}

const scenarios: DeskScenario[] = [
  {
    id: 'standard-order',
    tab: 'Standard order',
    channel: 'WhatsApp · 9:04 PM',
    time: '9:04 PM',
    customer:
      'Hi, do you have the 5L shea butter in stock? How much with delivery to Spintex?',
    reply:
      'Yes, it is in stock at GHS 480. Delivery inside Accra is GHS 30 (GHS 510 total). Reply with your name, address and phone number and I will send your Paystack link.',
    mode: 'auto',
    statusLabel: 'Runs on its own',
    outcomeTitle: 'Order #1042 logged · Paid via Paystack',
    outcomeDetail:
      'Price came from your list, payment was verified by Paystack, and the order sits ready to pack in the morning.',
  },
  {
    id: 'special-request',
    tab: 'Special request',
    channel: 'WhatsApp · 9:18 PM',
    time: '9:18 PM',
    customer:
      'Can I get 20 tubs at wholesale price if I need them delivered to Tema by Friday 8 AM?',
    reply:
      'I have noted 20 tubs for Tema by Friday 8 AM. Bulk pricing and early delivery need the owner to confirm, so I have sent your details straight to them now.',
    mode: 'handoff',
    statusLabel: 'Comes to you',
    outcomeTitle: 'Waiting for owner decision',
    outcomeDetail:
      'No invented discount and no unapproved delivery promise. You wake up with the full brief ready to quote.',
  },
  {
    id: 'room-booking',
    tab: 'Room booking',
    channel: 'Website & WhatsApp · 10:12 PM',
    time: '10:12 PM',
    customer:
      'Do you have a double room available this Friday to Sunday for two guests?',
    reply:
      'Standard double rooms are GHS 950 per night with breakfast included. I have captured your dates and contact details so reception can confirm your booking.',
    mode: 'auto',
    statusLabel: 'Logged for next shift',
    outcomeTitle: 'Booking request saved to front desk',
    outcomeDetail:
      'Captured while reception was busy, with dates, guest count and phone number in one place.',
  },
];

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const scenario = scenarios[activeIndex];

  return (
    <section className="hero-v2" aria-labelledby="home-title">
      <div className="agency-container hero-v2-grid">
        <div className="hero-v2-copy">
          <Reveal>
            <p className="agency-eyebrow">
              WEBSITES · WHATSAPP ORDER DESKS · BUSINESS SYSTEMS
            </p>
          </Reveal>

          <Reveal delay={60}>
            <h1 id="home-title" className="hero-v2-title">
              Websites and WhatsApp desks
              <br />
              <em>that take the order for you.</em>
            </h1>
          </Reveal>

          <Reveal delay={110}>
            <p className="hero-v2-lead">
              We build websites, order assistants and simple internal systems
              for growing businesses. Your customers get quick answers and
              verified payment links from your own rules, and anything unusual
              comes straight to you.
            </p>
          </Reveal>

          <Reveal delay={150}>
            <div className="agency-actions hero-v2-actions">
              <Link className="agency-button" href="/agent-mapper">
                Book a free assessment <ArrowUpRight size={19} />
              </Link>
              <Link className="agency-text-link" href="#one-enquiry">
                Watch a full order <ArrowDown size={17} />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={190}>
            <ul className="hero-v2-facts" aria-label="What to expect">
              <li>Built for Ghana &amp; Nigeria</li>
              <li>Paystack &amp; MoMo ready</li>
              <li>Free assessment before any quote</li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={90} direction="none" className="hero-v2-stage">
          <section className="hero-v2-desk" aria-label="Live desk example">
            <div className="hero-v2-desk-top">
              <span className="hero-v2-desk-brand">
                <span className="hero-v2-dot" aria-hidden="true" />
                LIVE DESK PREVIEW
              </span>
              <span className="hero-v2-fictional">Fictional shop</span>
            </div>

            <div
              className="hero-v2-tabs"
              role="tablist"
              aria-label="Choose a customer message"
            >
              {scenarios.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeIndex}
                  className={index === activeIndex ? 'is-active' : ''}
                  onClick={() => setActiveIndex(index)}
                >
                  {item.tab}
                </button>
              ))}
            </div>

            <div className="hero-v2-thread" key={scenario.id}>
              <div className="hero-v2-bubble is-customer">
                <span className="hero-v2-bubble-meta">
                  <MessageSquare size={12} aria-hidden="true" />
                  Customer · {scenario.channel}
                </span>
                <p>{scenario.customer}</p>
              </div>

              <div className="hero-v2-bubble is-agent">
                <span className="hero-v2-bubble-meta">
                  <Sparkles size={12} aria-hidden="true" />
                  Your desk · Inside your rules
                </span>
                <p>{scenario.reply}</p>
              </div>

              <div
                className={`hero-v2-outcome ${
                  scenario.mode === 'handoff' ? 'is-handoff' : 'is-auto'
                }`}
              >
                <div className="hero-v2-outcome-head">
                  {scenario.mode === 'handoff' ? (
                    <Hand size={15} aria-hidden="true" />
                  ) : (
                    <CheckCircle2 size={15} aria-hidden="true" />
                  )}
                  <span className="hero-v2-outcome-tag">
                    {scenario.statusLabel}
                  </span>
                </div>
                <strong>{scenario.outcomeTitle}</strong>
                <p>{scenario.outcomeDetail}</p>
              </div>
            </div>
          </section>

          <p className="hero-v2-stage-note">
            Tap a scenario above to see what runs on its own and what waits for
            you.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
