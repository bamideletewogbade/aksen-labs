import { permanentRedirect } from 'next/navigation';

/**
 * Merged into What we do on 29 November 2026.
 *
 * Both pages answered "what would you actually do for my business?". This one
 * opened on a replay of one WhatsApp order (the homepage already follows the
 * same enquiry, with a sector picker), then the four stages again as tabbed
 * screens, then sector scenarios the homepage also covers. Each stage's
 * screen now sits inside that stage on What we do, and the homepage keeps the
 * one worked example. The address stays alive for links already shared.
 */
export default function SeeItWorkPage() {
  permanentRedirect('/solutions');
}
