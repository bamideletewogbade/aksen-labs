/**
 * "What you get": the screen a client actually receives for each stage of the
 * journey, drawn with sample data (26 Nov 2026).
 *
 * These replaced the live tools that used to sit on See it work. A drawn
 * screen cannot fail in front of a visitor and shows only what Aksen delivers
 * today: a website or shop with its admin, one inbox for every enquiry, the
 * order record with the Paystack check, and the monthly page of numbers. Every
 * figure is labelled as a sample; none is a client's.
 *
 * Since 29 Nov 2026 each screen sits inside its own stage on What we do,
 * instead of in a tabbed block on a separate page that told the four stages a
 * second time. The bullet points that came with each tab went too: they said
 * what the stage's "What we look after" list already says.
 */

import { CreditCard, MessageCircle, Package } from 'lucide-react';
import type { ReactElement } from 'react';
import type { JourneyStage } from '@/lib/agency-content';

/** What the screen is, in a few words, shown above it. */
export const screenTitles: Record<JourneyStage['id'], string> = {
  find: 'Your shop online, with an admin you run yourself',
  reach: 'One inbox, and every enquiry answered',
  buy: 'Orders written down, payments checked',
  know: 'One page of numbers, every month',
};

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

const screens: Record<JourneyStage['id'], () => ReactElement> = {
  find: ShopScreen,
  reach: InboxScreen,
  buy: OrderScreen,
  know: NumbersScreen,
};

/** The drawn screen for one stage, marked as a sample. */
export function StageScreen({ stage }: { stage: JourneyStage['id'] }) {
  const Screen = screens[stage];
  return (
    <div className="wg-stage">
      <Screen />
      <span className="wg-sample">Sample screen · not a client’s data</span>
    </div>
  );
}
