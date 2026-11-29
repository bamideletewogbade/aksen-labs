import { resolvePricingSelection } from '@/lib/pricing';
import { formatPrice } from '@/lib/currency';
import { requestCurrency } from '@/lib/request-currency';
import { presetFrom, mapperSteps } from '@/lib/mapper-questions';
import { whatsappDisplay } from '@/lib/contact-channels';
import type { Metadata } from 'next';
import { StandaloneMapper } from '@/components/standalone-mapper';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { SiteFooter, SiteNav } from '@/components/site-chrome';

export const metadata: Metadata = {
  title: 'Find your biggest leak | Aksen Labs',
  description: `A free assessment: ${mapperSteps.length} short questions about your business, then a starting point you can act on this week, and the first fix we could build. Send it to us only if you want a person to look.`,
};

/**
 * The free assessment (reworked 29 Nov 2026).
 *
 * The tool comes first. The three notes that used to sit above it pushed the
 * first question to 1,311px down a tablet and to the very bottom edge of a
 * small phone; they answer questions people have after starting, so they
 * now sit beside the tool on a wide screen and under it on a narrow one.
 */
export default async function OpportunityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selection = resolvePricingSelection(params.package);
  const preset = presetFrom(params);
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
      <main id="main-content" className="lf-page">
        <header className="agency-container lf-intro">
          <p className="agency-eyebrow">FREE ASSESSMENT</p>
          <h1>Where are you losing customers?</h1>
          <p>
            {mapperSteps.length} short questions. You get a starting point
            straight away, and you decide whether to send it to us.
          </p>
        </header>
        <div className="agency-container lf-layout">
          <StandaloneMapper
            key={`${shownSelection?.name ?? 'general'}-${preset?.problem ?? ''}`}
            pricingSelection={shownSelection}
            preset={preset}
          />
          <aside className="lf-aside" aria-label="About the assessment">
            <div>
              <h2>Not sure where the leak is?</h2>
              <p>
                That is normal. Pick whatever sounds closest: people cannot find
                you, messages go unanswered, orders get mixed up, or you cannot
                tell what is working. You can change any answer.
              </p>
            </div>
            <div>
              <h2>What happens if you send it?</h2>
              <p>
                A person looks at your business from the buyer’s side and
                replies by email with what we found and where we would start. It
                is free, and it commits you to nothing.
              </p>
            </div>
            <div>
              <h2>Rather just message us?</h2>
              {/* The number in the sentence rather than inside the button: in
                  a 300px column the two squeezed each other onto four lines. */}
              <p>
                WhatsApp reaches us directly on {whatsappDisplay}, and a person
                answers.
              </p>
              <WhatsAppLink />
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter compact />
    </div>
  );
}
