'use client';

/**
 * A front desk at work, as a replay: it plays itself and there is nothing to
 * type (26 Nov 2026).
 *
 * The page used to put a live AI desk in front of visitors. Anything live can
 * fail, and anything typeable can be pushed toward something we do not offer,
 * so the public pages show the work instead of inviting a test. Every line
 * here is fixed, so it cannot break and cannot say anything we did not write.
 *
 * The story is the one the company turns on: the desk answers from the price
 * list, writes the order up and sends the payment link, and the one thing it
 * may not decide, a discount, goes to the owner. The owner's step is drawn as
 * a person's, not the desk's.
 */

import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Pause,
  Play,
  RotateCcw,
  Search,
  UserRound,
} from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

type Beat =
  | { kind: 'customer'; time: string; text: string }
  | { kind: 'desk'; text: string }
  | { kind: 'owner'; time: string; text: string }
  | {
      kind: 'card';
      tone: 'check' | 'order' | 'handover' | 'paid';
      title: string;
      rows?: [string, string][];
      note?: string;
    };

const beats: Beat[] = [
  {
    kind: 'customer',
    time: '9:04 PM',
    text: 'Good evening. Do you still have the 5 litre shea butter? How much with delivery?',
  },
  {
    kind: 'card',
    tone: 'check',
    title: 'Checked your price list',
    rows: [
      ['Shea butter, 5 litre tub', '₦48,000 · in stock'],
      ['Standard delivery', '₦3,500 · next day'],
    ],
  },
  {
    kind: 'desk',
    text: 'Good evening. Yes, it is in stock at ₦48,000, and delivery is ₦3,500, so ₦51,500 in all. Shall I write it up for you?',
  },
  {
    kind: 'customer',
    time: '9:06 PM',
    text: 'Yes please. Tunde Bello, 0803 555 0198, 14 Palm Avenue. Can you do ₦45,000 if I pay now?',
  },
  {
    kind: 'card',
    tone: 'order',
    title: 'Order #1042 written up',
    rows: [
      ['1 × Shea butter, 5 litre', '₦48,000'],
      ['Delivery', '₦3,500'],
      ['Total', '₦51,500'],
    ],
    note: 'Name, phone and address saved.',
  },
  {
    kind: 'card',
    tone: 'handover',
    title: 'Passed to you · discount request',
    note: 'Tunde asks for ₦45,000 if he pays now. List price ₦51,500.',
  },
  {
    kind: 'desk',
    text: 'Thank you, Tunde. Your order is written up. Discounts are the owner’s call, so I have passed your request on. You will hear back shortly.',
  },
  {
    kind: 'owner',
    time: '9:11 PM',
    text: 'Approved ₦50,000 in total for a prompt payment.',
  },
  {
    kind: 'desk',
    text: 'Good news: the owner can do ₦50,000 in total. Here is your Paystack link for card or bank transfer.',
  },
  {
    kind: 'card',
    tone: 'paid',
    title: 'Paid · confirmed by Paystack',
    note: 'Order #1042 is ready to pack in the morning.',
  },
];

/** What the status line says once a beat has played. */
const status = (shown: number) => {
  const last = beats[shown - 1];
  if (!last) return { tone: 'desk', text: 'A customer is typing…' };
  if (last.kind === 'card' && last.tone === 'paid')
    return {
      tone: 'done',
      text: 'Paid and ready to pack. You made one decision.',
    };
  if (shown >= 6 && shown < 8)
    return { tone: 'you', text: 'Waiting for you: a discount request.' };
  if (last.kind === 'owner')
    return { tone: 'you', text: 'You decided. The desk takes it from here.' };
  return { tone: 'desk', text: 'Handled by the desk, from your price list.' };
};

const PACE = 1500;
const HOLD_AT_END = 5200;

function subscribeMotion(callback: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
const getReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const cardIcon = {
  check: Search,
  order: ClipboardList,
  handover: UserRound,
  paid: CreditCard,
};

export function DeskReplay() {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    getReducedMotion,
    () => false,
  );
  const [shown, setShown] = useState(1);
  const [paused, setPaused] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const visible = reduced ? beats.length : shown;

  useEffect(() => {
    if (reduced || paused) return;
    const done = shown >= beats.length;
    const timer = window.setTimeout(
      () => setShown((n) => (n >= beats.length ? 1 : n + 1)),
      done ? HOLD_AT_END : PACE,
    );
    return () => window.clearTimeout(timer);
  }, [shown, paused, reduced]);

  // Follow the replay inside its own window, never the page.
  useEffect(() => {
    const node = log.current;
    if (node) node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [visible]);

  const line = status(visible);

  return (
    <section
      className="rp"
      aria-label="Replay: a front desk handling one order"
    >
      {/* Plain divs, not header/footer: the site styles those elements. */}
      <div className="rp-head">
        <div>
          <strong>Sample skincare shop</strong>
          <span>WhatsApp · replay</span>
        </div>
        {!reduced && (
          <div className="rp-controls">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play the replay' : 'Pause the replay'}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setShown(1);
                setPaused(false);
              }}
              aria-label="Start the replay again"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        )}
      </div>
      <div className="rp-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${visible / beats.length})` }} />
      </div>
      <div className="rp-log" ref={log}>
        {beats.slice(0, visible).map((beat, index) => {
          if (beat.kind === 'card') {
            const Icon = cardIcon[beat.tone];
            return (
              <div className={`rp-card is-${beat.tone}`} key={index}>
                <span className="rp-card-title">
                  <Icon size={14} aria-hidden="true" /> {beat.title}
                </span>
                {beat.rows && (
                  <dl>
                    {beat.rows.map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {beat.note && <p>{beat.note}</p>}
              </div>
            );
          }
          return (
            <div className={`rp-bubble is-${beat.kind}`} key={index}>
              <span className="rp-who">
                {beat.kind === 'customer'
                  ? `Tunde · ${beat.time}`
                  : beat.kind === 'owner'
                    ? `You, the owner · ${beat.time}`
                    : 'Your front desk'}
              </span>
              <p>{beat.text}</p>
            </div>
          );
        })}
      </div>
      <div className={`rp-status is-${line.tone}`} aria-live="polite">
        {line.tone === 'done' ? (
          <CheckCircle2 size={15} aria-hidden="true" />
        ) : (
          <span className="rp-dot" aria-hidden="true" />
        )}
        {line.text}
      </div>
    </section>
  );
}
