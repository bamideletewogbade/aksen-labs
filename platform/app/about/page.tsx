/* oxlint-disable next/no-img-element -- Images use pre-encoded WebP sizes; the Workers deployment needs no image optimisation service. */
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { SiteFooter, SiteNav } from '@/components/site-chrome';
import { PageIntro } from '@/components/page-intro';
import { Reveal } from '@/components/agency-motion';
export const metadata: Metadata = {
  title: 'About Aksen Labs',
  description:
    'Aksen Labs builds websites with full admin backends, WhatsApp order desks, connected business systems and digital products for growing businesses anywhere.',
};
export default function AboutPage() {
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        <PageIntro
          variant="about"
          label="ABOUT AKSEN LABS"
          title={<>Practical websites and systems, built in the open.</>}
          text="Aksen Labs builds websites with full admin backends, WhatsApp desks and connected business systems for shops, hotels, schools, consultancies and growing teams. You deal directly with the people building your project, and the scope and price are agreed in writing before anything starts."
          image="agency-founders"
          alt="Two entrepreneurs collaborating in a contemporary design studio"
        />
        <section className="agency-container refresh-section refresh-scope">
          <Reveal>
            <p className="agency-eyebrow">WHAT GETS IN THE WAY</p>
            <h2>Most businesses are not held back by their idea.</h2>
          </Reveal>
          <Reveal delay={60}>
            <p>
              They are held back by a checkout nobody finishes, information
              sitting in four places, or one person who is the only one who
              knows how something works. None of that is interesting, and all of
              it is expensive.
            </p>
            <p>
              The job is working out which of those is actually costing you
              money, building the fix, and leaving your team able to run it
              without us. Sometimes that is an online shop with its own admin.
              Sometimes it is a hotel booking desk, an admissions portal, or
              shared customer records.
            </p>
            <Link className="agency-text-link" href="/solutions">
              Explore our services <ArrowUpRight size={18} />
            </Link>
          </Reveal>
        </section>
        <section className="refresh-connected">
          <div className="agency-container refresh-feature">
            <Reveal className="refresh-feature-image">
              <img
                src="/agency-intelligence.webp"
                width="1440"
                height="960"
                loading="lazy"
                alt="A glass core and connected layers representing reusable digital tools"
              />
            </Reveal>
            <Reveal delay={60}>
              <p className="agency-eyebrow">CLIENT WORK, AND OUR OWN</p>
              <h2>Client work pays for it. Building our own keeps it sharp.</h2>
              <p>
                Aksen Careers began as a CV reviewer and now covers the rest of
                a job search: finding roles, preparing each application against
                the actual advert, and keeping a record of what came of it.
              </p>
              <p>
                It is open to anyone and free while we build it. Searching needs
                no account. The free tools on the products page are live right
                now too.
              </p>
              <Link className="agency-text-link" href="/products">
                Explore our products <ArrowUpRight size={18} />
              </Link>
            </Reveal>
          </div>
        </section>
        <section className="agency-container refresh-section refresh-scope">
          <Reveal>
            <p className="agency-eyebrow">WHERE WE WORK</p>
            <h2>Remote-first delivery, wherever your business operates.</h2>
          </Reveal>
          <Reveal delay={60}>
            <p>
              Whether you run a shop, a hotel, a school, an edu-consultancy or a
              service team, if we can solve the bottleneck cleanly we can work
              with you.
            </p>
            <p>
              Every business has its own habits: which channels customers
              message on, how bookings or admissions are confirmed, and how
              people expect to pay. That shapes every build far more than any
              choice of framework does.
            </p>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
