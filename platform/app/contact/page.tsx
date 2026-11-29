import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowUpRight,
  Hammer,
  MapPin,
  MessageCircle,
  Search,
  UserRound,
} from 'lucide-react';
import { SiteFooter, SiteNav } from '@/components/site-chrome';
import { PageIntro } from '@/components/page-intro';
import { Reveal } from '@/components/agency-motion';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { whatsappDisplay } from '@/lib/contact-channels';
import { products } from '@/lib/product-catalog';

const careers = products.find((product) => product.slug === 'aksen-careers');

export const metadata: Metadata = {
  title: 'Contact | Aksen Labs',
  description:
    'Message Aksen Labs on WhatsApp, or tell us where your business loses customers and we reply by email. A person reads every message.',
};

/**
 * Contact, which replaced About on 29 November 2026.
 *
 * About mostly argued again what the homepage already argues: one team
 * instead of four vendors, and AI does the groundwork while a person
 * decides. What it said that no other page did was small, and is kept below:
 * you deal with the person who builds it, where we work, and Aksen Careers.
 * Meanwhile nothing answered the last question before someone gets in touch,
 * "how do I reach you, and who will I be talking to?". So the page leads
 * with the two ways in and keeps "who are you" as three short facts.
 *
 * No email address is published and no reply time is promised, because
 * neither is set. /about redirects here.
 */
export default function ContactPage() {
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        <PageIntro
          variant="about"
          label="CONTACT"
          title={<>Talk to the person who will build it.</>}
          text="Message us on WhatsApp, or tell us about your business and we reply by email. A person reads every message."
          image="agency-founders"
          alt="Two entrepreneurs collaborating in a contemporary design studio"
        />

        <section
          className="agency-container refresh-section ct-ways"
          aria-label="Two ways to reach us"
        >
          <Reveal as="article" className="ct-way">
            <span className="ct-way-icon" aria-hidden="true">
              <MessageCircle size={22} />
            </span>
            <p className="agency-eyebrow">QUICKEST</p>
            <h2>WhatsApp</h2>
            <p>
              A few lines or a voice note about your business is enough to
              start. It is a real number, answered by a person, not one of the
              sample businesses on this site.
            </p>
            <p className="ct-number">{whatsappDisplay}</p>
            <WhatsAppLink className="ct-whatsapp" />
          </Reveal>
          <Reveal as="article" className="ct-way" delay={70}>
            <span className="ct-way-icon" aria-hidden="true">
              <Search size={22} />
            </span>
            <p className="agency-eyebrow">FREE ASSESSMENT</p>
            <h2>Tell us where it leaks</h2>
            <p>
              Seven short questions about your business and where buyers slip
              away. We look at it from the buyer’s side and reply by email with
              what we found and where we would start. It costs nothing and
              commits you to nothing.
            </p>
            <Link className="agency-button" href="/agent-mapper">
              Find my biggest leak (free){' '}
              <ArrowUpRight size={18} strokeWidth={1.75} />
            </Link>
          </Reveal>
        </section>

        <section className="refresh-soft-band">
          <div className="agency-container refresh-section">
            <Reveal className="refresh-section-heading">
              <div>
                <p className="agency-eyebrow">WHO YOU WILL BE DEALING WITH</p>
                <h2>Straight to the person doing the work.</h2>
              </div>
            </Reveal>
            <ul className="ct-facts">
              <Reveal as="li">
                <Hammer size={20} aria-hidden="true" />
                <h3>The person who builds it</h3>
                <p>
                  You deal directly with the person building your project. Scope
                  and price are agreed in writing before anything starts.
                </p>
              </Reveal>
              <Reveal as="li" delay={60}>
                <MapPin size={20} aria-hidden="true" />
                <h3>Nigeria, Ghana and beyond</h3>
                <p>
                  Shops, hotels, schools, consultancies and service businesses
                  in Nigeria and Ghana, and remotely beyond, wherever we can fix
                  the leak cleanly.
                </p>
              </Reveal>
              <Reveal as="li" delay={120}>
                <UserRound size={20} aria-hidden="true" />
                <h3>A person decides</h3>
                <p>
                  AI answers the routine questions and keeps the records tidy.
                  It does not set a price, take a payment or promise a date.
                  That is how we run Aksen too.
                </p>
              </Reveal>
            </ul>
          </div>
        </section>

        {/* Careers lives here, not in the nav, since 26 Nov 2026: it is for
            jobseekers, and every nav item speaks to business owners. The id
            stays: admin screens link to /about#our-products. */}
        {careers?.href && (
          <section
            className="agency-container refresh-section ct-careers"
            id="our-products"
          >
            <Reveal>
              <p className="agency-eyebrow">LOOKING FOR WORK, NOT CUSTOMERS?</p>
              <p>
                Aksen Careers is our own job search tool: it finds roles,
                prepares each application against the actual advert and keeps a
                record of what came of it. It is open to anyone and free while
                we build it.
              </p>
              <a
                className="agency-text-link"
                href={careers.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Aksen Careers <ArrowUpRight size={18} />
              </a>
            </Reveal>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
