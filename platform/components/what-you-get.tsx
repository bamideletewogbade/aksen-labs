'use client';

/**
 * "What you get": the screens a client actually receives, one per stage of the
 * journey, drawn with sample data (26 Nov 2026).
 *
 * These replace the live tools that used to sit on See it work. A drawn screen
 * cannot fail in front of a visitor and shows only what Aksen delivers today:
 * a website or shop with its admin, one inbox for every enquiry, the order
 * record with the Paystack check, and the monthly page of numbers. Every
 * figure is labelled as a sample; none is a client's.
 */

import {
  ArrowUpRight,
  Check,
  CreditCard,
  MessageCircle,
  Package,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactElement } from 'react';
import { journey, type JourneyStage } from '@/lib/agency-content';

type Panel = {
  id: JourneyStage['id'];
  title: string;
  points: string[];
};

const panels: Panel[] = [
  {
    id: 'find',
    title: 'Your shop online, with an admin you run yourself',
    points: [
      'A website or shop that works well on a phone',
      'Products, prices and stock you update in minutes',
      'Profiles and reviews kept current, so search and AI assistants describe you correctly',
    ],
  },
  {
    id: 'reach',
    title: 'One inbox, and every enquiry answered',
    points: [
      'WhatsApp and website messages in one place',
      'Routine questions answered from your price list, at any hour',
      'Anything unusual marked for you, with the details already gathered',
    ],
  },
  {
    id: 'buy',
    title: 'Orders written down, payments checked',
    points: [
      'Every order recorded with the details the job needs',
      'Paystack payment links, and payment confirmed before anything ships',
      'Each customer’s history in one place',
    ],
  },
  {
    id: 'know',
    title: 'One page of numbers, every month',
    points: [
      'Enquiries, orders and where your buyers came from',
      'What buyers asked most, in their own words',
      'The next leak worth fixing, priced before any work starts',
    ],
  },
];

function ShopScreen() {
  return (
    <div className="wg-screen wg-shop">
      <div className="wg-browser">
        <span />
        <span />
        <span />
        <em>sampleshop.ng</em>
      </div>
      <div className="wg-shop-body">
        <div className="wg-products">
          {[
            ['Shea butter, 5 L', '₦48,000'],
            ['Black soap, 500 g', '₦4,500'],
            ['Shea butter, 1 L', '₦11,000'],
          ].map(([name, price]) => (
            <div className="wg-product" key={name}>
              <span className="wg-product-img" aria-hidden="true" />
              <strong>{name}</strong>
              <small>{price}</small>
            </div>
          ))}
        </div>
        <span className="wg-order-btn">
          <MessageCircle size={13} aria-hidden="true" /> Order on WhatsApp
        </span>
      </div>
      <div className="wg-admin">
        <span className="wg-admin-title">YOUR ADMIN</span>
        <dl>
          <div>
            <dt>Products</dt>
            <dd>24</dd>
          </div>
          <div>
            <dt>Orders today</dt>
            <dd>7</dd>
          </div>
          <div>
            <dt>Low stock</dt>
            <dd className="is-warn">2</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function InboxScreen() {
  const rows: [string, string, string, 'desk' | 'you' | 'order'][] = [
    ['Tunde', 'Yes please, 14 Palm Avenue…', 'Order written up', 'order'],
    ['Chika', 'Can I get 20 at a discount?', 'Waiting for you', 'you'],
    ['Ada', 'Is the large size available?', 'Answered by the desk', 'desk'],
    ['Musa', 'How much is delivery?', 'Answered by the desk', 'desk'],
  ];
  return (
    <div className="wg-screen wg-inbox">
      <span className="wg-screen-title">INBOX · WHATSAPP AND WEBSITE</span>
      <ul>
        {rows.map(([name, text, state, tone]) => (
          <li key={name}>
            <span className="wg-avatar" aria-hidden="true">
              {name[0]}
            </span>
            <span className="wg-inbox-text">
              <strong>{name}</strong>
              <small>{text}</small>
            </span>
            <span className={`wg-pill is-${tone}`}>{state}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OrderScreen() {
  return (
    <div className="wg-screen wg-order">
      <div className="wg-order-head">
        <span className="wg-screen-title">ORDER #1042</span>
        <span className="wg-pill is-paid">
          <CreditCard size={12} aria-hidden="true" /> Paid · Paystack
        </span>
      </div>
      <dl>
        {[
          ['Customer', 'Tunde Bello · 0803 ••• ••98'],
          ['Item', '1 × Shea butter, 5 litre'],
          ['Deliver to', '14 Palm Avenue · next day'],
          ['Agreed price', '₦50,000 (approved by you)'],
          ['Payment', 'Confirmed 9:14 PM'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <span className="wg-pack">
        <Package size={14} aria-hidden="true" /> Ready to pack
      </span>
    </div>
  );
}

function NumbersScreen() {
  const sources: [string, number][] = [
    ['WhatsApp', 58],
    ['Instagram', 27],
    ['Google', 15],
  ];
  return (
    <div className="wg-screen wg-numbers">
      <span className="wg-screen-title">NOVEMBER · SAMPLE MONTH</span>
      <dl className="wg-tiles">
        {[
          ['Enquiries', '214'],
          ['Orders', '63'],
          ['After 8 PM', '41%'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="wg-sources">
        <span>Where buyers came from</span>
        {sources.map(([name, share]) => (
          <div className="wg-bar" key={name}>
            <small>{name}</small>
            <span>
              <i style={{ width: `${share}%` }} />
            </span>
            <b>{share}%</b>
          </div>
        ))}
      </div>
      <p className="wg-next">
        <strong>Next leak to fix:</strong> 1 in 4 enquiries asks the delivery
        fee. Put it on every product page.
      </p>
    </div>
  );
}

const screens: Record<Panel['id'], () => ReactElement> = {
  find: ShopScreen,
  reach: InboxScreen,
  buy: OrderScreen,
  know: NumbersScreen,
};

export function WhatYouGet() {
  const [active, setActive] = useState<Panel['id']>('reach');
  const panel = panels.find((item) => item.id === active) ?? panels[0];
  const stage = journey.find((item) => item.id === active);
  const Screen = screens[active];
  return (
    <div className="wg">
      <div
        className="wg-tabs"
        role="tablist"
        aria-label="What you get, by stage"
      >
        {journey.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`wg-tab-${item.id}`}
            aria-selected={item.id === active}
            aria-controls="wg-panel"
            className={item.id === active ? 'is-active' : ''}
            onClick={() => setActive(item.id)}
          >
            <span aria-hidden="true">{item.number}</span>
            {item.name}
          </button>
        ))}
      </div>
      <div
        className="wg-panel"
        id="wg-panel"
        role="tabpanel"
        aria-labelledby={`wg-tab-${active}`}
      >
        <div className="wg-copy">
          <h3>{panel.title}</h3>
          <ul>
            {panel.points.map((point) => (
              <li key={point}>
                <Check size={16} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          {stage && (
            <p className="wg-decide">
              <UserRound size={15} aria-hidden="true" />
              {stage.decide}
            </p>
          )}
          <Link className="agency-text-link" href={`/solutions#${active}`}>
            More on {stage?.name.toLowerCase()} <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="wg-stage" aria-hidden="true">
          <Screen />
          <span className="wg-sample">Sample screen · not a client’s data</span>
        </div>
      </div>
    </div>
  );
}
