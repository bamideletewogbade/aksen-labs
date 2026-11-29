/* oxlint-disable next/no-img-element -- Images use pre-encoded WebP sizes; the Workers deployment needs no image optimisation service. */
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { SiteFooter, SiteNav } from '@/components/site-chrome';
import { PageIntro } from '@/components/page-intro';
import { Reveal } from '@/components/agency-motion';
import { products } from '@/lib/product-catalog';

const careers = products.find((product) => product.slug === 'aksen-careers');

export const metadata: Metadata = {
  title: 'About Aksen Labs',
  description:
    'Aksen Labs looks after how customers find you, reach you and buy from you, starting with the one place you lose the most customers.',
};
export default function AboutPage() {
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        <PageIntro
          variant="about"
          label="ABOUT AKSEN LABS"
          title={<>One team for the whole customer journey.</>}
          text="Aksen Labs works with shops, hotels, schools, consultancies and service businesses in Nigeria, Ghana and beyond. We start with the one place a business loses the most customers, fix it, and then look after the rest. You deal directly with the person building your project, and scope and price are agreed in writing before anything starts."
          image="agency-founders"
          alt="Two entrepreneurs collaborating in a contemporary design studio"
        />
        <section className="agency-container refresh-section refresh-scope">
          <Reveal>
            <p className="agency-eyebrow">WHY WE EXIST</p>
            <h2>The buyers are already out there. Too many slip away.</h2>
          </Reveal>
          <Reveal delay={60}>
            <p>
              The buyers are already out there asking. They search, they message
              at night, they try to order. Then they slip away: a listing that
              says nothing, a message nobody answered, an order lost in a chat
              thread. None of that is interesting, and all of it is expensive.
            </p>
            <p>
              Most businesses hire a different person for each piece: a web
              designer, a chatbot vendor, someone for adverts. Each piece works
              and nobody owns the result. We look after the whole journey, so
              there is one team to call and one page of numbers every month.
            </p>
            <Link className="agency-text-link" href="/solutions">
              What we look after <ArrowUpRight size={18} />
            </Link>
          </Reveal>
        </section>
        <section className="refresh-connected" id="our-products">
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
                It is open to anyone and free while we build it, and searching
                needs no account. If you are looking for work rather than
                customers, start there.
              </p>
              {/* Careers lives here, not in the nav, since 26 Nov 2026: it is
                  for jobseekers, and every nav item speaks to business owners.
                  Read from the catalogue so the address cannot drift. */}
              {careers?.href && (
                <a
                  className="agency-text-link"
                  href={careers.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Aksen Careers <ArrowUpRight size={18} />
                </a>
              )}
            </Reveal>
          </div>
        </section>
        <section className="agency-container refresh-section refresh-scope">
          <Reveal>
            <p className="agency-eyebrow">WHERE THE LINE IS</p>
            <h2>AI does the groundwork. A person decides.</h2>
          </Reveal>
          <Reveal delay={60}>
            <p>
              AI answers the routine questions, prepares orders and keeps the
              records tidy, at any hour. It does not set a price, take a
              payment, promise a date or make a deal. Those come to you, with
              the details already gathered.
            </p>
            <p>
              That rule is built into the systems we make, not just written in a
              policy. It is also how we run Aksen itself.
            </p>
          </Reveal>
        </section>
        <section className="refresh-soft-band">
          <Reveal className="agency-container refresh-section refresh-scope">
            <div>
              <p className="agency-eyebrow">WHERE WE WORK</p>
              <h2>Wherever your buyers are, we can work with you.</h2>
            </div>
            <div>
              <p>
                We work with businesses in Nigeria and Ghana, and remotely
                beyond. If we can fix the leak cleanly, we can work with you.
              </p>
              <p>
                Every market has its own habits: which channels buyers message
                on, how bookings are confirmed and how people expect to pay.
                That shapes every fix far more than any choice of software.
              </p>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
