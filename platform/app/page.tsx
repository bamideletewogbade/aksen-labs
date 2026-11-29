import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SiteFooter, SiteNav } from '@/components/site-chrome';
import { Reveal } from '@/components/agency-motion';
import { JourneyHero } from '@/components/journey-hero';
import { HomeFlow } from '@/components/home-flow';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { journey } from '@/lib/agency-content';

/**
 * The homepage argues the identity adopted 26 November 2026, in five sections:
 *
 *   1. Hero          the promise, and one buyer's journey with a leak found and fixed
 *   2. One team      why one team beats four vendors who each own one piece
 *   3. How we work   one leak first, at a fixed price, then the rest monthly
 *   4. One leak      the WhatsApp enquiry followed end to end, and where the line sits
 *   5. Start here    the free assessment
 *
 * The full footer follows, as on the inner pages: it is pinned and the page
 * lifts off it, ending on "Where are you losing customers?". Section 5 asks
 * the question from the other side ("Not sure where the leak is?") so the two
 * do not repeat each other.
 *
 * Pitch the journey, sell one step: every section points back at the free
 * assessment, and none of them says "we do everything".
 */

const vendors = [
  {
    who: 'A web designer',
    gap: 'Builds the site, then moves on to the next client.',
  },
  {
    who: 'A chatbot vendor',
    gap: 'Answers messages, but cannot see your orders.',
  },
  {
    who: 'An SEO freelancer',
    gap: 'Reports rankings, not buyers.',
  },
  {
    who: 'A spreadsheet',
    gap: 'Updated when somebody remembers.',
  },
];

const steps = [
  {
    number: '01',
    price: 'Free',
    title: 'We find your biggest leak',
    body: 'We look at your business from the buyer’s side: your listings, your replies, your order process and what Google and ChatGPT say about you. If nothing is worth fixing, we tell you.',
    lit: 1,
    tone: 'is-leak',
  },
  {
    number: '02',
    price: 'Fixed price',
    title: 'We fix that one thing',
    body: 'Scope, price and timing agreed in writing before work starts. You see it working on your own products and prices before you rely on it.',
    lit: 1,
    tone: 'is-fix',
  },
  {
    number: '03',
    price: 'Monthly',
    title: 'Then we look after the rest',
    body: 'Once the first fix is working, we take on the next stage and send you the numbers every month: what buyers asked, what converted, what to fix next.',
    lit: 4,
    tone: 'is-fix',
  },
];

const leaks = [
  'People cannot find us online',
  'Messages go unanswered',
  'Orders get lost or mixed up',
  'We cannot tell what is working',
];

export default function Home() {
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        <JourneyHero />

        {/* 2. One team, not four vendors: the reason the identity is end to end. */}
        <section id="one-team" className="agency-container refresh-section">
          <Reveal className="refresh-section-heading">
            <div>
              <p className="agency-eyebrow">ONE TEAM, NOT FOUR VENDORS</p>
              <h2>
                Every piece works.
                <br />
                <em>Nobody owns the result.</em>
              </h2>
            </div>
            <p>
              Most businesses hire a different person for each part of the
              journey. Each one does their piece. The buyer still slips through
              the gaps between them.
            </p>
          </Reveal>

          <div className="jt-compare">
            <Reveal className="jt-usual">
              <span className="refresh-small-index">THE USUAL WAY</span>
              <ul>
                {vendors.map((vendor, index) => (
                  <li
                    key={vendor.who}
                    style={
                      {
                        '--jt-tilt': `${(index % 2 ? 1 : -1) * 0.6}deg`,
                      } as CSSProperties
                    }
                  >
                    <strong>{vendor.who}</strong>
                    <span>{vendor.gap}</span>
                  </li>
                ))}
              </ul>
              <p className="jt-verdict">
                Four invoices. Four logins. Nobody can tell you how many buyers
                you lost last month.
              </p>
            </Reveal>

            <Reveal delay={80} className="jt-aksen">
              <span className="refresh-small-index">WITH AKSEN LABS</span>
              <ol className="jt-chain">
                {journey.map((item) => (
                  <li key={item.id}>
                    <span className="jt-chain-node" aria-hidden="true">
                      {item.number}
                    </span>
                    <span className="jt-chain-text">
                      <strong>{item.name}</strong>
                      <small>{item.short}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="jt-verdict">
                One team looking after the whole journey. One number to call.
                One page a month that shows what is working.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 3. How we work: one leak first, then the rest. */}
        <section id="how-we-work" className="refresh-soft-band">
          <div className="agency-container refresh-section">
            <Reveal className="refresh-section-heading">
              <div>
                <p className="agency-eyebrow">HOW WE WORK</p>
                <h2>
                  Start with one leak.
                  <br />
                  <em>Then the rest.</em>
                </h2>
              </div>
              <p>
                You do not hand a stranger your whole business on day one. You
                start with one fix, see it work, then decide what comes next.
              </p>
            </Reveal>

            <ol className="jw-steps">
              {steps.map((step, index) => (
                <Reveal
                  as="li"
                  key={step.number}
                  delay={index * 70}
                  className="jw-step"
                >
                  <div className="jw-step-head">
                    <span className="jw-step-num">{step.number}</span>
                    <span className="jw-step-price">{step.price}</span>
                  </div>
                  <div className={`jw-meter ${step.tone}`} aria-hidden="true">
                    {journey.map((stage, i) => (
                      <span
                        key={stage.id}
                        className={i < step.lit ? 'is-lit' : ''}
                      />
                    ))}
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. One leak fixed end to end, paired with where the line sits. */}
        <section
          id="one-enquiry"
          className="agency-container refresh-section refresh-flow"
        >
          <Reveal className="refresh-flow-head">
            <p className="agency-eyebrow">ONE LEAK, FIXED · REACH YOU</p>
            <h2>One enquiry, start to finish.</h2>
            <p>
              The most common leak we see is the unanswered message. Pick a
              business below and click through one enquiry, from the first
              message to an order your team can act on.
            </p>
          </Reveal>

          <Reveal delay={60} direction="none">
            <HomeFlow />
          </Reveal>

          <Reveal delay={80} className="home-rule-strip">
            <div className="home-rule-col">
              <span className="refresh-small-index">
                AI HANDLES THE ROUTINE
              </span>
              <ul>
                <li>
                  Answers from your listed prices, room rates or programme
                  guides
                </li>
                <li>
                  Collects every detail an order, booking or application needs
                </li>
                <li>
                  Sends the payment link and logs the confirmed record for your
                  team
                </li>
              </ul>
            </div>
            <div className="home-rule-col is-yours">
              <span className="refresh-small-index">A PERSON DECIDES</span>
              <ul>
                <li>A custom price, group discount or unlisted request</li>
                <li>A date, room or deadline you have not already approved</li>
                <li>A complaint, refund or anything it is unsure about</li>
              </ul>
            </div>
          </Reveal>
        </section>

        {/* A "Try it yourself" grid of free AI tools sat here until 26 Nov
            2026. Live tools can fail in front of a visitor, so the public
            pages show the work instead (see /see-it-work). */}

        {/* 5. One clear closing offer: the free assessment. */}
        <section className="agency-container refresh-section refresh-why">
          <Reveal className="refresh-why-copy">
            <p className="agency-eyebrow">START HERE</p>
            <h2>
              Not sure where
              <br />
              <em>the leak is?</em>
            </h2>
            <p>
              That is what the free assessment is for. We check all four places
              buyers slip away, show you what we found and where we would start.
              You decide what happens next.
            </p>
            <ul className="jc-leaks" aria-label="What the assessment checks">
              {leaks.map((leak) => (
                <li key={leak}>{leak}</li>
              ))}
            </ul>
            <div className="agency-actions">
              <Link className="agency-button" href="/agent-mapper">
                Find my biggest leak (free){' '}
                <ArrowUpRight size={18} strokeWidth={1.75} />
              </Link>
              <WhatsAppLink />
            </div>
          </Reveal>
          <Reveal delay={80} className="refresh-why-mark">
            <blockquote>
              <p>
                We would rather show you the fix working on your own business
                than tell you what it could do.
              </p>
              <cite>Aksen Labs · Found. Trusted. Chosen.</cite>
            </blockquote>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
