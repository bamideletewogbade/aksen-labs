import { permanentRedirect } from 'next/navigation';

/**
 * Became Contact on 29 November 2026; the reasoning is in app/contact/page.tsx.
 * The address stays alive for links already shared, and the Aksen Careers
 * section keeps its #our-products anchor there.
 */
export default function AboutPage() {
  permanentRedirect('/contact');
}
