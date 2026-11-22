import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteFooter, SiteNav } from '@/components/site-chrome';
import { Reveal } from '@/components/agency-motion';
import { HeroShowcase } from '@/components/hero-animations';
import { HomeFlow } from '@/components/home-flow';
import { WhatsAppLink } from '@/components/whatsapp-link';

/**
 * The homepage tells one clear story in five sections:
 *
 *   1. Hero          what we build + interactive preview of the rule boundary
 *   2. What we build three concrete things we deliver (websites, desks, systems)
 *   3. One enquiry   one WhatsApp order followed end to end + where the line sits
 *   4. Try it now    direct links to working free tools and live demonstrations
 *   5. Start here    the free assessment and how to reach us
 *
 * The footer runs in compact mode so the page does not repeat a second full
 * enquiry banner right beneath the closing section.
 */

const pillars = [
  {
    number: '01',
    title: 'Websites & online shops',
    description:
      'Clean websites, product catalogues, bookings and online checkout, complete with a full admin backend so you can manage products, prices, stock and orders yourself.',
    href: '/solutions',
    linkLabel: 'See websites & shops',
  },
  {
    number: '02',
    title: 'WhatsApp & support desks',
    description:
      'Assistants that answer from your approved prices, collect complete order details and pass special requests straight to you.',
    href: '/agents',
    linkLabel: 'See how agents work',
  },
  {
    number: '03',
    title: 'Business systems',
    description:
      'Practical internal tools for orders, client records, approvals and daily operations so work stops living inside chat threads.',
    href: '/solutions',
    linkLabel: 'See business systems',
  },
];

const openTools = [
  {
    badge: 'FREE TOOL',
    title: 'Business agents',
    description:
      'Describe your business and get a structured draft you can review right away. No account needed.',
    href: '/business-agents',
    cta: 'Try a business agent',
  },
  {
    badge: 'LIVE DEMO',
    title: 'Order walkthrough',
    description:
      'Follow one fictional enquiry from first message to quote, payment check and handover.',
    href: '/order-demo',
    cta: 'Open order demo',
  },
  {
    badge: 'LIVE DEMO',
    title: 'Support assistant',
    description:
      'Ask a question the shop can answer, then one it cannot, and see how it hands over instead of guessing.',
    href: '/support-demo',
    cta: 'Try support demo',
  },
  {
    badge: 'LIVE DEMO',
    title: 'Review workspace',
    description:
      'See how an assistant prepares a brief from source notes while a person keeps the final approval.',
    href: '/workspace-demo',
    cta: 'Explore workspace',
  },
];

export default function Home() {
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        <HeroShowcase />

        {/* 2. Three concrete things we build, so any visitor immediately sees where they fit. */}
        <section id="what-we-do" className="agency-container refresh-section">
          <Reveal className="refresh-section-heading">
            <div>
              <p className="agency-eyebrow">WHAT WE BUILD</p>
              <h2>
                Three ways we help
                <br />
                <em>your business run smoother.</em>
              </h2>
            </div>
            <p>
              Start with the one bottleneck costing you the most time or orders.
              We build it, set it up around your rules and support it month to
              month.
            </p>
          </Reveal>

          <div className="home-pillars">
            {pillars.map((pillar, index) => (
              <Reveal
                key={pillar.title}
                delay={index * 60}
                className="home-pillar-card"
              >
                <span className="home-pillar-num" aria-hidden="true">
                  {pillar.number}
                </span>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
                <Link className="agency-text-link" href={pillar.href}>
                  {pillar.linkLabel}{' '}
                  <ArrowUpRight size={15} strokeWidth={1.75} />
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 3. One enquiry followed end to end across industries, paired with the rule boundary. */}
        <section id="one-enquiry" className="refresh-soft-band">
          <div className="agency-container refresh-section refresh-flow">
            <Reveal className="refresh-flow-head">
              <p className="agency-eyebrow">ONE ENQUIRY, START TO FINISH</p>
              <h2>Watch one message become finished work.</h2>
              <p>
                Pick a business example below and click through the four steps
                to see how routine enquiries get answered, logged in your admin
                and handed to your team ready to act on.
              </p>
            </Reveal>

            <Reveal delay={60} direction="none">
              <HomeFlow />
            </Reveal>

            <Reveal delay={80} className="home-rule-strip">
              <div className="home-rule-col">
                <span className="refresh-small-index">RUNS ON ITS OWN</span>
                <ul>
                  <li>
                    Answers from your listed prices, room rates or programme
                    guides
                  </li>
                  <li>
                    Collects every detail an order, booking or application needs
                  </li>
                  <li>
                    Sends the payment link and logs the confirmed record in your
                    admin
                  </li>
                </ul>
              </div>
              <div className="home-rule-col">
                <span className="refresh-small-index">COMES TO YOU</span>
                <ul>
                  <li>A custom price, group discount or unlisted request</li>
                  <li>
                    A date, room or deadline you have not already approved
                  </li>
                  <li>A complaint, refund or anything it is unsure about</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 4. Direct access to working free tools and demos before any conversation. */}
        <section id="try-it" className="agency-container refresh-section">
          <Reveal className="refresh-section-heading">
            <div>
              <p className="agency-eyebrow">OPEN NOW · NO ACCOUNT</p>
              <h2>
                Try it yourself
                <br />
                <em>before we ever speak.</em>
              </h2>
            </div>
            <p>
              One free tool and three interactive walkthroughs. No install, no
              email wall. Judge the work directly.
            </p>
          </Reveal>

          <div className="home-try-grid">
            {openTools.map((tool, index) => (
              <Reveal key={tool.href} delay={index * 50}>
                <Link href={tool.href} className="home-try-card">
                  <span
                    className={`home-try-badge ${
                      tool.badge === 'FREE TOOL' ? 'is-free' : ''
                    }`}
                  >
                    {tool.badge}
                  </span>
                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                  <span className="home-try-cta">
                    {tool.cta} <ArrowUpRight size={15} strokeWidth={1.75} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 5. One clear closing offer: the free assessment. */}
        <section className="refresh-soft-band">
          <div className="agency-container refresh-section refresh-why">
            <Reveal className="refresh-why-copy">
              <p className="agency-eyebrow">START HERE</p>
              <h2>
                A free assessment.
                <br />
                <em>Then you decide.</em>
              </h2>
              <p>
                We look at how your business runs today and find where orders,
                customers or time are slipping. It costs nothing. If a fix is
                worth building, you get a written quote. If not, we say so.
              </p>
              <ul className="refresh-why-promises">
                <li>You see it working before you commit to it.</li>
                <li>
                  You set the prices and rules once. It works inside them.
                </li>
                <li>
                  Scope and price are agreed in writing before work starts.
                </li>
              </ul>
              <div className="agency-actions">
                <Link className="agency-button" href="/agent-mapper">
                  Book a free assessment{' '}
                  <ArrowUpRight size={18} strokeWidth={1.75} />
                </Link>
                <WhatsAppLink />
              </div>
            </Reveal>
            <Reveal delay={80} className="refresh-why-mark">
              <blockquote>
                <p>
                  I would rather show you the thing running than tell you what
                  it could do.
                </p>
                <cite>Aksen Labs · Built in the open.</cite>
              </blockquote>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter compact />
    </div>
  );
}
