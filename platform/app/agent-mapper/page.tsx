import { resolvePricingSelection } from '@/lib/pricing';
import { formatPrice } from '@/lib/currency';
import { requestCurrency } from '@/lib/request-currency';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/agency-motion';
import type { Metadata } from 'next';
import { StandaloneMapper } from '@/components/standalone-mapper';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { SiteFooter, SiteNav } from '@/components/site-chrome';
export const metadata: Metadata = {
  title: 'Find your biggest leak | Aksen Labs',
  description:
    'A free assessment: answer three questions about your business, see where you may be losing customers and a suggested first fix, then choose whether to send it to Aksen Labs.',
};
export default async function OpportunityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const selection = resolvePricingSelection((await searchParams).package);
  // Formatted here rather than in the mapper. The mapper is a client component
  // and shows this figure as text, and the visitor arrives from a pricing page
  // that was showing their currency: seeing a different one on the next screen
  // would read as two different prices for the same package.
  const { currency } = await requestCurrency();
  const shownSelection = selection
    ? { name: selection.name, price: formatPrice(selection.price, currency) }
    : undefined;
  return (
    <div className="agency-site refresh-site">
      <SiteNav />
      <main id="main-content">
        <section className="agency-contact-section agency-container opening-contact">
          <Reveal className="agency-contact-copy">
            <p className="agency-eyebrow">FREE ASSESSMENT</p>
            <h1>Where are you losing customers?</h1>
            <p>
              Tell us a little about your business and where things go wrong.
              Add one real example if you like. You’ll get a suggested first
              fix, then decide whether to send it to us.
            </p>
            <div className="agency-contact-note">
              <strong>Not sure where the leak is?</strong>
              <p>
                That is normal. People cannot find you, messages go unanswered,
                orders get mixed up, or you cannot tell what is working. Start
                with whichever sounds closest.
              </p>
            </div>
            <div className="agency-contact-note">
              <strong>What happens after you send it?</strong>
              <p>
                We look at your business from the buyer’s side and reply by
                email with what we found and where we would start. The
                assessment is free, and sending it does not commit you to
                anything.
              </p>
            </div>
            <div className="agency-contact-note">
              <strong>Would you rather just message us?</strong>
              <p>
                WhatsApp reaches us directly, and a person answers. This is not
                one of the demonstrations on this site: those use fictional
                businesses. Email still works if you prefer a written trail.
              </p>
              <WhatsAppLink showNumber />
            </div>
            <div className="contact-opening-signoff">
              <ArrowUpRight strokeWidth={0.8} />
              <span>
                YOUR BIGGEST LEAK.
                <br />
                ONE FIX TO START WITH.
              </span>
            </div>
          </Reveal>
          <StandaloneMapper
            key={shownSelection?.name ?? 'general'}
            pricingSelection={shownSelection}
          />
        </section>
      </main>
      <SiteFooter compact />
    </div>
  );
}
