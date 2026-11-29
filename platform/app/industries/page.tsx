import { redirect } from 'next/navigation';

/**
 * Industries moved onto /solutions.
 *
 * It was a nav item leading to one interactive explorer and a note saying the
 * scenarios are illustrative rather than completed work. That is a continuation
 * of "what we could do for you", not a separate question, so it now sits under
 * the services it illustrates. The address stays because it has been linked.
 *
 * 26 Nov 2026: moved again, to /see-it-work, beside the demos. "What does this
 * look like where I work" is a way of seeing it, not a list of services.
 *
 * 29 Nov 2026: See it work merged into What we do and its sector scenarios
 * went, since the homepage's worked example already lets a reader pick shops,
 * hotels, schools or service businesses. So this lands there.
 */
export default function IndustriesPage() {
  redirect('/#one-enquiry');
}
