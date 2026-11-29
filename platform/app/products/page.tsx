import { permanentRedirect } from 'next/navigation';

/**
 * Merged on 26 November 2026, when the nav went from six items to four. The
 * free tools and demos moved to /see-it-work, beside the live front desk, and
 * Aksen Careers moved to About, because it is for jobseekers rather than for
 * the business owners the rest of the site speaks to. The address stays alive
 * so links already shared still land somewhere useful.
 *
 * 29 Nov 2026: straight to What we do, since See it work merged into it.
 */
export default function ProductsPage() {
  permanentRedirect('/solutions');
}
