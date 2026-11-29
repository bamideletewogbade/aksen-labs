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
  /**
   * What Ask Aksen says when it answers without a model, which is the
   * default since 29 Nov 2026 (GUIDE_LIVE in app/api/chat/route.ts).
   * Written to be shown to a visitor as it stands: `content` is not, because
   * some of it is instructions for a model ("do not name a city").
   */
  reply: string;
};
export const knowledgeVersion = '2026-11-29';

// The words an owner uses for each stage and service, beyond the ones in its
// own copy. Found by asking typical questions with the model switched off
// (29 Nov 2026): "Instagram ads" reached Aksen Careers and "an app for our
// school" reached Reach you, because neither entry used those words.
const stageWords: Record<string, string> = {
  find: 'google maps search seo reviews review rating website site online shop profile chatgpt found visible visibility listing',
  reach:
    'whatsapp messages message enquiries enquiry reply replies night answer answering inbox chat chats dms front desk',
  buy: 'orders order lost payment payments paystack transfer delivery deliveries invoice checkout',
  know: 'ads adverts advert advertising instagram facebook spend spending numbers report reports measure works working roi results',
};
const serviceWords: Record<string, string> = {
  products:
    'app apps mobile portal platform new product idea prototype software build school booking system',
};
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
      reply:
        'The What we do page takes each stage in turn: where buyers slip away, one example of it handled with the one decision left to you, and the screen you would get: your shop and admin, one inbox for every enquiry, the order record with the Paystack check, and a monthly page of numbers. The homepage follows one WhatsApp enquiry from first message to paid order. Both use sample data. To see it on your own business, start the free assessment.',
    },
    {
      id: 'agency',
      source:
        'agencyDescription in lib/agency-content.ts, plus a note written here.',
      title: 'About Aksen',
      href: '/contact',
      keywords:
        'aksen agency nigeria ghana africa location based base office country countries where who company what do you do team work with sector sectors industry hotels hotel schools school shops shop retail businesses',
      content:
        agencyDescription +
        // The founder asked on 26 November 2026 that the city not be named
        // publicly, so the assistant names countries served and no base.
        ' We work with businesses in Nigeria and Ghana; other markets depend on project fit and delivery arrangements. No office address or city is published, so do not name one.',
      reply:
        'Aksen Labs looks after how customers find you, reach you and buy from you: your online presence, your enquiries and your orders, plus a monthly page of numbers. We start with the one place you lose the most customers, fix that at a fixed price, then take on the rest. We work with businesses in Nigeria and Ghana, and further afield where we can deliver well.',
    },
    ...journey.map((stage) => ({
      id: `journey-${stage.id}`,
      title: stage.name,
      href: `/solutions#${stage.id}`,
      source: 'journey in lib/agency-content.ts, one entry per stage.',
      keywords: `${stage.name} ${stage.question} ${stage.covers.join(' ')} ${stageWords[stage.id] ?? ''}`,
      content: `${stage.name}: ${stage.question} What we look after: ${stage.covers.join('; ')}. A person still decides: ${stage.decide} A typical leak (illustrative, not a client): ${stage.leak}`,
      reply: `${stage.name}: ${stage.question} What we look after:\n${stage.covers.map((item) => `- ${item}`).join('\n')}\nYou still decide: ${stage.decide.charAt(0).toLowerCase()}${stage.decide.slice(1)}`,
    })),
    ...services.map((s) => ({
      id: s.id,
      title: s.title,
      href: `/solutions#${s.id}`,
      source: 'services in lib/agency-content.ts, one entry per service.',
      keywords: `${s.title} ${s.capabilities.join(' ')} ${s.exampleScope.join(' ')} ${serviceWords[s.id] ?? ''}`,
      content: `${s.description} Capabilities: ${s.capabilities.join('; ')}. Deliverable: ${s.deliverable}. These are service capabilities subject to scoping, not integrations already installed for this visitor.`,
      reply: `${s.description} It is scoped and priced after the free assessment, which costs nothing.`,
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
      // Every figure here is read from the published stages. A hard-coded
      // build price had already fallen out of step with the pricing page once.
      reply: `The assessment is free for every business: we find where orders, customers or time are slipping and suggest the smallest fix worth doing. We talk about money only if a build would help. Builds start at ${both(stages[1].price).replaceAll('From ', '')}; monthly care starts at ${both(stages[2].price).replaceAll('From ', '')}. Nigerian businesses are quoted and invoiced in naira, Ghanaian ones in cedis. Scope, payment milestones, included support and dates are agreed in the proposal. The Pricing page has the full ranges and what is not included.`,
    },
    {
      id: 'process',
      source: 'approach in lib/agency-content.ts.',
      title: 'How we work',
      href: '/pricing#how',
      keywords:
        'process start started starting work build launch discovery scope timeline kickoff approach consultation assessment happens happen first step steps next',
      content: approach
        .map((a) => `${a.title}: ${a.detail} Output: ${a.output}`)
        .join('\n'),
      reply:
        'It starts with a free assessment that finds where buyers slip away. If a fix is worth doing, you get a fixed price in writing before any work starts, and you see it working on your own products and prices before you rely on it. Once it works, we look after it monthly and take on the next stage when you are ready. The Pricing page has each step with its price.',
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
      reply:
        'Aksen Careers is our own job search product. It builds or reviews a CV, finds roles, prepares each application against the real advert and records what happened next, and it only sends an application you have approved. It is open to anyone and free while we build it, searching needs no account, and the Contact page links to it. It has no subscription price, and no paid plan is published.',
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
      reply:
        'The examples on this site use sample businesses and sample data, and say so. We do not publish client names, results or testimonials without a measured outcome and the client’s written permission, and none is published yet. The free assessment shows what the work would look like on your own business.',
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
      reply: `Two ways to reach the team. Message ${whatsappDisplay} on WhatsApp, where a person answers, or send the free assessment and we reply by email. This chat cannot see accounts, orders or invoices, and it cannot book, refund or take payments. Please do not share passwords or card details here.`,
    },
    {
      id: 'demos',
      source:
        'Written in lib/support-knowledge.ts. The scenarios are supportScenarios, lower in the same file.',
      title: 'How a front desk works',
      href: '/agents',
      keywords:
        'demo demonstrate whatsapp chatbot bot bots agent agents assistant automate automated automatic voice test front desk ai reply replies customers',
      content:
        'A front desk answers WhatsApp and website enquiries from the business’s approved prices and policies, asks for missing details, writes up the order and passes anything else to a person: discounts, custom prices, dates not already approved, complaints. The How our front desks work page explains it, and the homepage follows one enquiry end to end with a sample business. Nothing on this site sends WhatsApp messages, creates real orders or reserves appointments. A live WhatsApp deployment requires an agreed scope, business account/channel setup, approved knowledge, integration credentials, testing and handoff arrangements. This assistant is text based; voice and image input are not enabled here.',
      reply:
        'A front desk answers WhatsApp and website enquiries from your approved prices and policies, asks for any missing details, writes up the order and passes anything else to you: discounts, custom prices, dates you have not approved, complaints. Setting one up needs an agreed scope, your WhatsApp Business account, your approved information and testing with your team before a customer sees it. The How our front desks work page explains more.',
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
// Words that say nothing about the topic. Matched as substrings they made
// "how" hit "show" and "you" hit almost every entry, so ties went to
// whichever entry came first in the list (29 Nov 2026).
const fillerWords = new Set(
  'the and for you your are can how what does did with this that have has our who why when where which will would could should about from into they them their there here just also any all get got want need tell me please hello thanks'.split(
    ' ',
  ),
);

/**
 * Each question word counts once per entry: twice when it is one of the
 * entry's keywords, once when it only appears in the body. Whole words only,
 * allowing an ending ("price" finds "prices"). The keywords are the entry's
 * statement of what it is about, so they outweigh a passing mention.
 */
export function scoreSupportArticles(
  question: string,
  history: string[] = [],
): ArticleMatch[] {
  const terms = [
    ...new Set(
      (
        `${question} ${history.slice(-2).join(' ')}`
          .toLowerCase()
          // "ai" is the one two-letter word owners ask about.
          .match(/[a-z0-9]{3,}|\bai\b/g) || []
      ).filter((term) => !fillerWords.has(term)),
    ),
  ];
  return supportArticles()
    .map((article) => {
      const keywords = article.keywords.toLowerCase();
      const body = article.content.toLowerCase();
      let score = 0;
      const matched: string[] = [];
      for (const term of terms) {
        const word = new RegExp(`\\b${term}`);
        if (word.test(keywords)) score += 2;
        else if (word.test(body)) score += 1;
        else continue;
        matched.push(term);
      }
      return { article, score, matched };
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
/**
 * The answer without a model: the reply of the entry that best matches the
 * question. It used to have words for two topics (pricing and Aksen Careers)
 * and one stock paragraph for everything else, which was fine while it only
 * covered for a model that was briefly down. Since 29 Nov 2026 it answers by
 * default, so every entry carries its own reply.
 *
 * Pricing wins when the question is about money, even if it also mentions
 * WhatsApp or a website. Only then: the pricing entry names WhatsApp too (a
 * package is a "WhatsApp assistant"), so "how do I contact you on WhatsApp"
 * used to get the price list. Without the question, pricing wins whenever it
 * matched, as before.
 */
export function supportFallback(articles: SupportArticle[], question?: string) {
  const aboutMoney =
    question === undefined ||
    /\b(price|prices|pricing|cost|costs|how much|fee|fees|charge|budget|quote|quotation|pay|paid|naira|cedis?|deposit|afford|expensive|cheap)\b|₦|\$|gh₵/i.test(
      question,
    );
  const article =
    (aboutMoney && articles.find((a) => a.id === 'pricing')) || articles[0];
  return (
    article?.reply ||
    'Aksen looks after how customers find you, reach you and buy from you: your online presence, your enquiries and your orders, plus a monthly page of numbers. We start with the one place you lose the most customers. Tell us where you think you lose customers, or start the free assessment.'
  );
}
