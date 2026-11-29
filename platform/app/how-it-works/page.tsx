import { permanentRedirect } from 'next/navigation';

/**
 * Merged into Pricing on 26 November 2026, when the nav went from six items to
 * four. The approach and the price list were the same three steps told twice,
 * once without the numbers. The address stays alive for links already shared.
 */
export default function ApproachPage() {
  permanentRedirect('/pricing#how');
}
