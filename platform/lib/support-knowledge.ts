import {
  agencyDescription,
  journey,
  services,
  approach,
} from './agency-content';
import { stages, carePlans, pricingGroups, pricingFaqs } from './pricing';
import { products } from './product-catalog';
import { whatsappDisplay } from './contact-channels';
import { formatPrice, type Price } from './currency';

/**
 * The assistant quotes naira and cedis side by side: Nigerian businesses are
 * quoted and invoiced in naira, Ghanaian ones in cedis. The naira figures are
 * the set Nigerian prices from lib/pricing.ts, not a conversion.
 */
const cedis = (price: Price) => formatPrice(price, 'GHS');
const both = (price: Price) =>
  `${formatPrice(price, 'NGN')} in Nigeria, ${cedis(price)} in Ghana`;

export type SupportArticle = {
  id: string;
  title: string;
  href: string;
  keywords: string;
  content: string;
  /**
   * Where this entry's words actually come from, for whoever has to change
   * them later. Most of these are assembled from the same modules the public
   * site renders, so editing the article means editing the source, and the
   * knowledge screen previously gave no clue which one.
   *
   * Read by the admin only. The chat route sends the model id, title and
   * content and nothing else, so a file path cannot reach a prompt.
   */
  source: string;
};
export const knowledgeVersion = '2026-11-29';
export function supportArticles(): SupportArticle[] {
  return [
    {
      // Rewritten 26 Nov 2026: public pages show the work instead of inviting
      // visitors to test live tools. 29 Nov 2026: See it work merged into What
      // we do, and the worked example lives on the homepage.
      id: 'business-agents',
      source:
        'Written in lib/support-knowledge.ts. The example is components/home-flow.tsx; the screens are components/what-you-get.tsx inside components/journey-stages.tsx.',
      title: 'What we do, with the screens you get',
      href: '/solutions',
      keywords:
        'demo see it work example show how does it work front desk agent tools try test free whatsapp order screens',
      content:
        'The What we do page takes each stage of the customer journey in turn: where buyers slip away, one example of it being handled with the one decision left to the owner, and the screen a client receives: their shop and admin, one inbox, the order record with the Paystack check, and the monthly page of numbers. The homepage follows one WhatsApp enquiry from first message to paid order, for a shop, a hotel, a school or a service business. Both use sample businesses and sample data. The best way to see it on your own business is the free assessment. No paid agent subscription is offered.',
    },
    {
      id: 'agency',
      source:
        'agencyDescription in lib/agency-content.ts, plus a note written here.',
      title: 'About Aksen',
      href: '/contact',
      keywords:
        'aksen agency nigeria ghana africa location who company what do you do',
      content:
        agencyDescription +
        // The founder asked on 26 November 2026 that the city not be named
        // publicly, so the assistant names countries served and no base.
        ' We work with businesses in Nigeria and Ghana; other markets depend on project fit and delivery arrangements. No office address or city is published, so do not name one.',
    },
    ...journey.map((stage) => ({
      id: `journey-${stage.id}`,
      title: stage.name,
      href: `/solutions#${stage.id}`,
      source: 'journey in lib/agency-content.ts, one entry per stage.',
      keywords: `${stage.name} ${stage.question} ${stage.covers.join(' ')}`,
      content: `${stage.name}: ${stage.question} What we look after: ${stage.covers.join('; ')}. A person still decides: ${stage.decide} A typical leak (illustrative, not a client): ${stage.leak}`,
    })),
    ...services.map((s) => ({
      id: s.id,
      title: s.title,
      href: `/solutions#${s.id}`,
      source: 'services in lib/agency-content.ts, one entry per service.',
      keywords: `${s.title} ${s.capabilities.join(' ')} ${s.exampleScope.join(' ')}`,
      content: `${s.description} Capabilities: ${s.capabilities.join('; ')}. Deliverable: ${s.deliverable}. These are service capabilities subject to scoping, not integrations already installed for this visitor.`,
    })),
    {
      id: 'pricing',
      source:
        'stages, pricingGroups, carePlans and pricingFaqs in lib/pricing.ts. The same figures the pricing page renders.',
      title: 'Service pricing in naira and cedis',
      href: '/pricing',
      keywords:
        'price pricing cost budget fee quote quotation naira ngn cedi ghs assessment deposit payment care monthly support hours timeline delivery weeks credit refund',
      // Until 29 Nov 2026 this was cedis only, "the currency of the contract".
      // Since the move to Lagos, Nigerian work is quoted and invoiced in
      // naira, so a Lagos owner asking the price gets a naira figure.
      content: `Businesses in Nigeria are quoted and invoiced in naira, businesses in Ghana in cedis; anywhere else the proposal states the currency. Each figure below is given for both. ${stages.map((s) => `${s.title}: ${both(s.price)} ${s.cadence}`).join('; ')}. Packages: ${pricingGroups.flatMap((g) => g.packages.map((p) => `${p.name}: ${both(p.price)}; ${p.scope}; estimated ${p.timing}`)).join('\n')}. Care: ${carePlans.map((p) => `${p.name}: ${both(p.price)}; ${p.coverage}`).join('\n')}. ${pricingFaqs.map((f) => `${f.question} ${f.answer}`).join('\n')}`,
    },
    {
      id: 'process',
      source: 'approach in lib/agency-content.ts.',
      title: 'How we work',
      href: '/pricing#how',
      keywords:
        'process start work build launch discovery scope timeline kickoff approach consultation',
      content: approach
        .map((a) => `${a.title}: ${a.detail} Output: ${a.output}`)
        .join('\n'),
    },
    {
      id: 'catalog',
      source: 'products and freeTools in lib/product-catalog.ts.',
      title: 'Aksen products',
      href: '/contact',
      keywords:
        // "cv forge" and "folio" stay: the product answered to both before it
        // opened as Aksen Careers, and anyone who saw it then will ask by the
        // name they saw.
        'aksen careers cv forge folio resume optimizer reviewer ats cover letter remote jobs job search jobs application applications interview workspace product trial subscription signup demo free tools agents',
      content:
        products
          .map(
            (p) =>
              `${p.name}: ${p.status}. ${p.description} ${p.stages
                .map((s) => `${s.title}: ${s.items.join('; ')}`)
                .join(
                  '. ',
                )}. ${p.limits || ''} ${p.href ? `Page: ${p.href}` : 'No public address yet; it cannot be used from this site.'}`,
          )
          .join('\n') +
        '\nTo see what Aksen does for a business, use the What we do page.' +
        '\nThese agency service prices are not product subscriptions. No public paid launch or guaranteed ATS score or hiring outcome is established.',
    },
    {
      // 29 Nov 2026: no client is named here. This text reaches the public
      // assistant, and client records never reach public assets; the client
      // this entry used to name has not agreed to be an example.
      id: 'examples',
      source:
        'Written in lib/support-knowledge.ts. Deliberately cautious: no published case studies exist yet.',
      title: 'Examples and past work',
      href: '/#one-enquiry',
      keywords:
        'examples case study client result portfolio proof past work testimonials furniture retail restaurant hotel school',
      content:
        'The examples on this site use sample businesses and sample data, and say so. Aksen does not publish client names, results or testimonials without a measured outcome and the client’s written permission, and none is published yet. Do not name any client, and do not claim measured savings, testimonials or past results. To see what the work would look like on the visitor’s own business, suggest the free assessment.',
    },
    {
      id: 'support',
      source:
        'Written in lib/support-knowledge.ts. The WhatsApp number comes from lib/contact-channels.ts.',
      title: 'Talk to the team',
      href: '/agent-mapper',
      keywords:
        'human person contact support help broken login issue complaint refund urgent invoice order status existing project email whatsapp message phone number call',
      content: `Two ways to reach the team. The business enquiry form takes your goal and a reply address. Or message ${whatsappDisplay} on WhatsApp, which is a real number answered by a person and is not one of the fictional demonstrations on this site. This public assistant cannot view private accounts, invoices, orders or projects, book meetings, issue refunds, send emails or WhatsApp messages, accept payments or make commitments. Do not ask for passwords, card details or credentials. An escalation note can be recorded for the team, but it does not guarantee a reply or a booked appointment. Existing clients should use their agreed project support channel. No public response SLA is established, on either channel.`,
    },
    {
      id: 'demos',
      source:
        'Written in lib/support-knowledge.ts. The scenarios are supportScenarios, lower in the same file.',
      title: 'How a front desk works',
      href: '/agents',
      keywords:
        'demo demonstrate whatsapp chatbot agent assistant automate voice test front desk',
      content:
        'A front desk answers WhatsApp and website enquiries from the business’s approved prices and policies, asks for missing details, writes up the order and passes anything else to a person: discounts, custom prices, dates not already approved, complaints. The How our front desks work page explains it, and the homepage follows one enquiry end to end with a sample business. Nothing on this site sends WhatsApp messages, creates real orders or reserves appointments. A live WhatsApp deployment requires an agreed scope, business account/channel setup, approved knowledge, integration credentials, testing and handoff arrangements. This assistant is text based; voice and image input are not enabled here.',
    },
  ];
}
/** How many entries the assistant is given for one question. */
export const retrievedArticleLimit = 5;

export type ArticleMatch = {
  article: SupportArticle;
  score: number;
  /** The words from the question that this entry actually contains. */
  matched: string[];
};

/**
 * Scoring, exposed so the admin can show what the assistant would retrieve for
 * a question and why.
 *
 * Retrieval was invisible: the only way to find out whether an entry would ever
 * be reached was to ask the live assistant and infer it from the answer. That
 * made a badly keyworded entry impossible to spot until a customer hit it.
 *
 * retrieveSupportArticles is built on this rather than beside it, so the
 * preview cannot drift from the behaviour it claims to preview.
 */
export function scoreSupportArticles(
  question: string,
  history: string[] = [],
): ArticleMatch[] {
  const terms = [
    ...new Set(
      `${question} ${history.slice(-2).join(' ')}`
        .toLowerCase()
        .match(/[a-z0-9]{3,}/g) || [],
    ),
  ];
  return supportArticles()
    .map((article) => {
      const haystack = `${article.keywords} ${article.content}`.toLowerCase();
      const matched = terms.filter((term) => haystack.includes(term));
      return { article, score: matched.length, matched };
    })
    .sort((a, b) => b.score - a.score);
}

export function retrieveSupportArticles(
  question: string,
  history: string[] = [],
): SupportArticle[] {
  return scoreSupportArticles(question, history)
    .filter((x) => x.score > 0)
    .slice(0, retrievedArticleLimit)
    .map((x) => x.article);
}
export const supportScenarios = {
  commerce: {
    title: 'Custom orders',
    prompt: 'I want a shelf made to fit my room. What do you need?',
    facts:
      'FICTIONAL CEDAR HOME DEMO. Standard shelf: GHS 450, width 80 cm, natural oak finish. Custom dimensions and other finishes require a human quotation. Ask for width, height, finish and delivery area; no address or phone number is needed for this demo. Stock, lead time and delivery fee are unconfirmed. No customer-specific order lookup is available. Payment screenshots cannot verify a payment. No payment, order or refund can be processed in this demo.',
  },
  booking: {
    title: 'Booking enquiries',
    prompt: 'Can I book a design consultation tomorrow?',
    facts:
      'FICTIONAL CEDAR STUDIO DEMO. Offers 30-minute online design consultations. Ask for preferred day, timezone and topic. Calendar availability, fees and staff availability are unknown. Do not confirm a slot or create a booking. Summarize a proposed request for a human to confirm. No contact information is needed for this demo.',
  },
} as const;
export type SupportScenario = keyof typeof supportScenarios;
export function requestedHandoff(question: string) {
  return /\b(human|person|speak to|talk to|complaint|refund|password|my (?:order|invoice|project|account)|charged|urgent)\b/i.test(
    question,
  );
}
export function supportFallback(articles: SupportArticle[]) {
  const article = articles.find((a) => a.id === 'pricing') || articles[0];
  if (article?.id === 'pricing')
    // Every figure here is read from the published stages. A hard-coded build
    // price had already fallen out of step with the pricing page once.
    return `The assessment is free for every business: we find where orders, customers or time are slipping and suggest the smallest fix worth doing. We talk about money only if a build would help. Builds start at ${both(stages[1].price).replaceAll('From ', '')}; monthly care starts at ${both(stages[2].price).replaceAll('From ', '')}. Nigerian businesses are quoted and invoiced in naira, Ghanaian ones in cedis. Scope, payment milestones, included support and dates are agreed in the proposal. Use the pricing page for the full ranges and exclusions.`;
  if (article?.id === 'catalog')
    return 'Aksen Careers, which was called CV Forge before it opened, is our own job search product. It builds or reviews a CV, finds roles, prepares each application against the real advert and records what happened next, and it only sends an application you have approved. It is open to anyone and free while we build it, searching needs no account, and it runs on its own address rather than on this site. It has no subscription price, and no paid plan is published. To see what Aksen builds for a business, the See it work page shows a front desk handling one enquiry, with sample data.';
  return 'Aksen looks after how customers find you, reach you and buy from you: your online presence, your enquiries and your orders, plus a monthly page of numbers. We start with the one place you lose the most customers. We work with businesses in Nigeria, Ghana and beyond. Tell us where you think you lose customers, or start the free assessment.';
}
