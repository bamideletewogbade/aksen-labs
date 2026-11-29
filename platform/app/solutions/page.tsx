import Link from 'next/link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Megaphone,
  MessageCircle,
  Star,
  type LucideIcon,
} from 'lucide-react';
import { SiteFooter, SiteNav } from '@/components/site-chrome';
import { Reveal } from '@/components/agency-motion';
import { StageBoard } from '@/components/stage-board';
import { journey, services, type JourneyStage } from '@/lib/agency-content';

export const metadata: Metadata = {
  title: 'What we do | Aksen Labs',
  description:
    'How customers find you, reach you and buy from you, and the monthly numbers that show what works. Start with the stage where you lose the most customers.',
};

// New products and custom applications sit outside the journey: they are for
// a business that needs something that does not exist yet, scoped on its own.
const custom = services.find((service) => service.id === 'products');

/**
 * The lock screen in the opening: one owner's day, newest on top, one message
 * per stage of the journey. Sample messages, not a client's. No app logos:
 * the source is named in words only.
 */
const notifications: {
  time: string;
  app: string;
  icon: LucideIcon;
  from?: string;
  text: string;
  stage: JourneyStage['id'];
}[] = [
  {
    time: '10:42 PM',
    app: 'WhatsApp',
    icon: MessageCircle,
    from: 'Ada',
    // A dining set, not a frame, since 29 Nov 2026: a frame shop in Lekki read
    // too much like a real client who has not agreed to be an example.
    text: 'Hi, is the 6-seater dining set still available? How much with delivery?',
    stage: 'reach',
  },
  {
    time: '6:05 PM',
    app: 'Ads',
    icon: Megaphone,
    text: 'Your adverts spent ₦45,000 this week and 12 people messaged. How many bought?',
    stage: 'know',
  },
  {
    time: '11:30 AM',
    app: 'WhatsApp',
    icon: MessageCircle,
    from: 'Tobi',
    text: 'I sent the money this morning. Did you see it? Which size did I order again?',
    stage: 'buy',
  },
  {
    time: '9:15 AM',
    app: 'Reviews',
    icon: Star,
    text: 'New 2★ review: “Messaged twice, nobody replied.”',
    stage: 'find',
  },
];

/**
 * Organised by the customer journey since 26 November 2026, not by the four
 * capability areas. A buyer recognises "messages go unanswered"; nobody
 * recognises "business systems & operations". The capability areas still
 * exist underneath (lib/agency-content.ts) and each stage links to the one
 * that does most of its work, so the enquiry form arrives pre-filled.
 */
export default function ServicesPage() {
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        {/* The opening shares the homepage's ground and type but not its idea.
            The homepage explains the journey; this page starts from the thing
            an owner already knows, their own phone, and every message on it
            jumps to the stage that fixes it. Rebuilt 26 Nov 2026. */}
        <section className="wd-hero wd-hero-crop" aria-labelledby="wd-title">
          <div className="jh-backdrop" aria-hidden="true" />
          <div className="agency-container wd-hero-grid">
            <div className="jh-copy">
              <Reveal>
                <p className="agency-eyebrow jh-eyebrow">WHAT WE DO</p>
              </Reveal>
              <Reveal delay={60}>
                <h1 id="wd-title" className="jh-title wd-title">
                  Every buzz on your phone is a buyer.{' '}
                  <em>We help you keep them.</em>
                </h1>
              </Reveal>
              <Reveal delay={110}>
                <p className="jh-lead">
                  A price question at 10pm. A review nobody answered. A transfer
                  nobody checked. We look after all of it: how customers find
                  you, reach you and buy from you, and the numbers that show
                  what is working.
                </p>
              </Reveal>
              <Reveal delay={150}>
                <div className="agency-actions jh-actions">
                  <Link className="agency-button" href="/agent-mapper">
                    Find my biggest leak (free){' '}
                    <ArrowUpRight size={18} strokeWidth={1.75} />
                  </Link>
                  <Link className="agency-text-link" href="/pricing#how">
                    How it works and what it costs{' '}
                    <ArrowUpRight size={16} strokeWidth={1.75} />
                  </Link>
                </div>
              </Reveal>
              <Reveal delay={190}>
                <p className="wd-hint">
                  <span aria-hidden="true">↳</span> Tap any message on the phone
                  to see what we do about it.
                </p>
                <a href="#something-new" className="wd-extra">
                  <span aria-hidden="true">+</span>
                  Need something that does not exist yet?
                </a>
              </Reveal>
            </div>

            {/* The phone rises from the bottom edge and is cropped there, so
                the opening stays short and the stages below start on the
                first screen. The oldest message fades under the edge. */}
            <Reveal
              delay={90}
              direction="none"
              className="wd-phone-wrap is-cropped"
            >
              <div className="wd-phone">
                <div className="wd-phone-notch" aria-hidden="true" />
                <div className="wd-lock" aria-hidden="true">
                  <span className="wd-lock-day">Thursday</span>
                  <span className="wd-lock-time">10:43</span>
                  <span className="wd-lock-count">
                    {notifications.length} notifications
                  </span>
                </div>
                <nav
                  className="wd-notes"
                  aria-label="Sample messages, each linked to what we do about it"
                >
                  {notifications.map((note, index) => {
                    const stage = journey.find(
                      (item) => item.id === note.stage,
                    );
                    return (
                      <a
                        key={note.time}
                        href={`#${note.stage}`}
                        className="wd-note"
                        style={
                          {
                            '--wd-delay': `${0.5 + (notifications.length - 1 - index) * 0.55}s`,
                          } as CSSProperties
                        }
                      >
                        <span className="wd-note-head">
                          <span className="wd-note-app" aria-hidden="true">
                            <note.icon size={13} strokeWidth={2} />
                          </span>
                          <span className="wd-note-source">
                            {note.app}
                            {note.from && <strong> · {note.from}</strong>}
                          </span>
                          <span className="wd-note-time">{note.time}</span>
                        </span>
                        <span className="wd-note-text">{note.text}</span>
                        <span className="wd-note-fix">
                          {stage?.name}{' '}
                          <ArrowDown size={12} aria-hidden="true" />
                        </span>
                      </a>
                    );
                  })}
                </nav>
              </div>
            </Reveal>
          </div>
        </section>
        <section
          id="capabilities"
          className="agency-container refresh-capabilities"
        >
          {/* Each stage leads with the leak, then shows one case moving
              through it as a board of who acts, so the reader sees where the
              decisions land instead of reading it. The list of what we look
              after follows, shorter, because the board already shows most of
              it. Reworked 26 Nov 2026. */}
          {journey.map((stage, index) => (
            <Reveal key={stage.id} delay={index * 40}>
              <article className="refresh-capability wd-stage" id={stage.id}>
                <div className="refresh-capability-title">
                  <span className="refresh-small-index">{stage.number}</span>
                  <h2>{stage.name}</h2>
                  <p>{stage.question}</p>
                </div>
                <p className="svc-leak">
                  <span>Where buyers slip away</span>
                  {stage.leak}
                </p>
                <StageBoard stage={stage.id} />
                <div className="wd-stage-foot">
                  <div>
                    <p className="wd-stage-label">What we look after</p>
                    <ul>
                      {stage.covers.map((item) => (
                        <li key={item}>
                          <Check size={16} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="wd-stage-links">
                    <Link
                      className="agency-text-link"
                      href={`/agent-mapper?service=${stage.serviceId}`}
                    >
                      Start with this one <ArrowUpRight size={17} />
                    </Link>
                    {/* The front desk replay on See it work shows this stage
                        as a conversation, so the stage points at it. */}
                    {stage.id === 'reach' && (
                      <Link className="agency-text-link" href="/see-it-work">
                        Watch it handle an order <ArrowUpRight size={17} />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </section>

        {custom && (
          <section className="refresh-soft-band" id="something-new">
            <Reveal className="agency-container refresh-section refresh-scope">
              <div>
                <p className="agency-eyebrow">SOMETHING NEW</p>
                <h2>Need something that does not exist yet?</h2>
              </div>
              <div>
                <p>
                  Sometimes the fix is a new product: a client portal, a booking
                  app, a service you want to sell online. We test the idea with
                  real users first, then build it. This is scoped on its own,
                  never bundled into a first fix.
                </p>
                <ul className="svc-custom">
                  {custom.capabilities.map((item) => (
                    <li key={item}>
                      <Check size={16} />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  className="agency-text-link"
                  href={`/agent-mapper?service=${custom.id}`}
                >
                  Talk about an idea <ArrowUpRight size={18} />
                </Link>
              </div>
            </Reveal>
          </section>
        )}

        {/* The page used to close on "Fix one thing. See it work. Then
            decide.", which the homepage and Pricing both already say. The
            hero links to Pricing and the footer asks the closing question. */}
      </main>
      <SiteFooter />
    </div>
  );
}
