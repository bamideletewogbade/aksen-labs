import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Check, UserRound } from 'lucide-react';
import { SiteNav, SiteFooter } from '@/components/site-chrome';
import { Reveal } from '@/components/agency-motion';
import { DeskReplay } from '@/components/desk-replay';
import { WhatYouGet } from '@/components/what-you-get';
import { IndustryExplorer } from '@/components/industry-explorer';

export const metadata: Metadata = {
  title: 'See it work | Aksen Labs',
  description:
    'Watch one WhatsApp enquiry become a paid order, and see the screens you get: your shop and admin, one inbox, the order record with the Paystack check, and your monthly numbers.',
};

/**
 * Watch, don't test (decided by the founder, 26 Nov 2026).
 *
 * This page used to open on a live AI front desk and list four free AI tools
 * to try. Anything live can fail in front of a visitor, and anything a visitor
 * can type into can be pushed toward something we do not offer. So nothing
 * here takes input or calls a model:
 *
 *   1. the replay       one enquiry becoming a paid order, playing itself
 *   2. what you get     the screens a client receives, with sample data
 *   3. your sector      what the same fixes look like where you work
 *
 * The tool pages (/business-agents, /support-demo, /order-demo,
 * /workspace-demo) still exist by direct link; no public page sends people to
 * them. Everything shown is something Aksen delivers today.
 */
export default function SeeItWorkPage() {
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        {/* id kept as front-desk: older links point here. */}
        <section
          id="front-desk"
          className="wd-hero sw-hero"
          aria-labelledby="sw-title"
        >
          <div className="jh-backdrop" aria-hidden="true" />
          <div className="agency-container wd-hero-grid sw-hero-grid">
            <div className="jh-copy">
              <Reveal>
                <p className="agency-eyebrow jh-eyebrow">SEE IT WORK</p>
              </Reveal>
              <Reveal delay={60}>
                <h1 id="sw-title" className="jh-title wd-title">
                  One 9pm message. <em>One paid order.</em>
                </h1>
              </Reveal>
              <Reveal delay={110}>
                <p className="jh-lead">
                  Watch a front desk handle a real kind of enquiry on WhatsApp.
                  It answers from your price list, writes up the order and sends
                  the payment link. When the customer asks for a discount, it
                  comes to you.
                </p>
              </Reveal>
              <Reveal delay={150}>
                <div className="sw-rules">
                  <div>
                    <span className="sw-rules-head is-can">
                      THE DESK HANDLES
                    </span>
                    <ul>
                      <li>
                        <Check size={15} /> Prices and stock
                      </li>
                      <li>
                        <Check size={15} /> Writing up the order
                      </li>
                      <li>
                        <Check size={15} /> The Paystack link
                      </li>
                    </ul>
                  </div>
                  <div>
                    <span className="sw-rules-head is-you">YOU DECIDE</span>
                    <ul>
                      <li>
                        <UserRound size={15} /> Discounts
                      </li>
                      <li>
                        <UserRound size={15} /> Special requests
                      </li>
                      <li>
                        <UserRound size={15} /> Anything unusual
                      </li>
                    </ul>
                  </div>
                </div>
              </Reveal>
            </div>
            <Reveal delay={90} direction="none" className="sw-desk">
              <DeskReplay />
            </Reveal>
          </div>
        </section>

        <section className="refresh-soft-band" id="what-you-get">
          <div className="agency-container refresh-section">
            <Reveal className="refresh-section-heading">
              <div>
                <p className="agency-eyebrow">WHAT YOU GET</p>
                <h2>The screens you will use every day.</h2>
              </div>
              <p>
                One for each place buyers slip away. Drawn here with sample
                data; yours carry your products, prices and customers.
              </p>
            </Reveal>
            <Reveal delay={60} direction="none">
              <WhatYouGet />
            </Reveal>
          </div>
        </section>

        <section
          id="your-sector"
          className="agency-container refresh-industries"
          aria-label="What it looks like in your sector"
        >
          <div className="refresh-section-heading">
            <div>
              <p className="agency-eyebrow">IN YOUR SECTOR</p>
              <h2>Find the one that sounds like your week.</h2>
            </div>
            <p>
              Pick your sector and see what fixing a familiar leak could look
              like there.
            </p>
          </div>
          <IndustryExplorer />
          <p className="refresh-scenario-note">
            Illustrative scenarios, not completed client projects. We agree the
            exact tools, connections and outcomes with your business.{' '}
            <Link href="/agent-mapper">
              Want to see it on your own business? <ArrowUpRight size={13} />
            </Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
