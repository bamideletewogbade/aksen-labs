export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  short: string;
  description: string;
  buyerExplanation: string;
  capabilities: string[];
  question: string;
  deliverable: string;
  exampleScope: string[];
}

export const services: ServiceItem[] = [
  {
    id: 'commerce',
    number: '01',
    title: 'Customer experience & commerce',
    short: 'Websites, online shops and booking tools that help customers buy.',
    description:
      'Give customers a clear, dependable path from discovering your business to choosing, paying, receiving orders, and coming back.',
    buyerExplanation: 'Help customers discover, choose and buy from you',
    capabilities: [
      'Websites, online shops & full admin backends',
      'Checkout, card & mobile money payments',
      'Booking, admissions & scheduling flows',
      'Customer enquiries & self-service tools',
    ],
    question: 'How do we turn customer interest into reliable revenue?',
    deliverable:
      'A connected buying experience with the payment, enquiry, and admin tools your team needs behind it.',
    exampleScope: [
      'Storefront & full shop admin backend',
      'Online payment & checkout integration',
      'Automated order confirmations',
      'Staff enquiry inbox',
    ],
  },
  {
    id: 'operations',
    number: '02',
    title: 'Business systems & operations',
    short: 'Keep customer records, orders and team handovers connected.',
    description:
      'Bring customer information, orders and tasks together so your team can find the latest details and see who needs to act next.',
    buyerExplanation: 'Connect the information and work your team relies on',
    capabilities: [
      'Centralized customer & project records',
      'Staff admin portals & workspaces',
      'Approval workflows & task management',
      'Connections between your existing tools',
    ],
    question: 'How do we scale operations without creating internal chaos?',
    deliverable:
      'Shared records and clear responsibilities for the work your team needs to carry forward.',
    exampleScope: [
      'Internal operations workspace',
      'Inventory & order sync',
      'Automated staff handoffs',
      'Approval gate tracking',
    ],
  },
  {
    id: 'insight',
    number: '03',
    title: 'Data & business insight',
    short: 'Reports and dashboards that show how your business is doing.',
    description:
      'Turn scattered transactions, inquiries, and customer records into clear reports you can actually make decisions with.',
    buyerExplanation: 'Make performance easier to understand and act on',
    capabilities: [
      'Dashboards for sales and operations',
      'Data cleaning & consolidation',
      'Revenue, inventory & pipeline reporting',
      'Summaries for business reviews',
    ],
    question:
      'How do we know what is actually working and where we are losing revenue?',
    deliverable:
      'Useful reporting built directly around the decisions founders and managers need to make every week.',
    exampleScope: [
      'Executive performance dashboard',
      'Pipeline conversion tracking',
      'Weekly automated digest',
      'Customer retention metrics',
    ],
  },
  {
    id: 'products',
    number: '04',
    title: 'Digital products & new services',
    short: 'Test a new idea, then build a custom application or service.',
    description:
      'Turn a new business idea into a tested digital product built for real users, connected to online payments and ready to launch.',
    buyerExplanation: 'Turn a business idea into something people can use',
    capabilities: [
      'Customer research & idea testing',
      'Interactive prototypes to test with users',
      'Custom web & mobile applications',
      'Client portals & self-service tools',
    ],
    question:
      'Could we turn a manual service or new idea into a custom software product?',
    deliverable:
      'A focused digital product, from initial validation and prototype to production build and launch roadmap.',
    exampleScope: [
      'Interactive clickable prototype',
      'Production web application',
      'User onboarding & authentication',
      'Usage tracking & an improvement plan',
    ],
  },
];

/**
 * The customer journey Aksen looks after, from the identity adopted on
 * 26 November 2026 (Docs/Aksen-Labs-Messaging.md). One list feeds the homepage
 * hero, the homepage chain and the services page, so the four stages are worded
 * the same everywhere.
 *
 * `leak`, `fix` and `decide` are the sample story the hero plays: a typical
 * leak, not a client's. `serviceId` points at the capability area that does
 * most of the work, so the enquiry form can pre-select it.
 */
export interface JourneyStage {
  id: 'find' | 'reach' | 'buy' | 'know';
  number: string;
  name: string;
  question: string;
  short: string;
  leak: string;
  fix: string;
  decide: string;
  covers: string[];
  serviceId: ServiceItem['id'];
  /**
   * The homepage headline's ending while the hero card shows this stage:
   * "More customers from …". Each names the demand an owner already has at
   * that stage (29 Nov 2026), so the promise reads as concrete, not general.
   */
  heroEnd: string;
  /** The first sentence of the homepage lead while this stage shows. */
  heroLead: string;
}

export const journey: JourneyStage[] = [
  {
    id: 'find',
    number: '01',
    name: 'Find you',
    question: 'Can buyers find you and trust what they see?',
    short: 'Website or shop, Google profile, reviews, what AI tells buyers',
    leak: 'A buyer asks ChatGPT for a furniture shop in Lekki. Three names come back. Yours is not one of them.',
    fix: 'Your profiles, reviews and business facts set up so Google and AI assistants can read them.',
    decide: 'You approve every word that goes public.',
    covers: [
      'A website or online shop with an admin you run yourself',
      'Google Business profile, photos and opening hours kept current',
      'Asking happy customers for reviews, and replying to them',
      'Checking what ChatGPT and Google tell buyers about you, and fixing what is wrong',
    ],
    serviceId: 'commerce',
    heroEnd: 'the people already searching for you.',
    heroLead:
      'We help buyers who search Google and ChatGPT for what you sell find you, and trust what they see.',
  },
  {
    id: 'reach',
    number: '02',
    name: 'Reach you',
    question: 'Does every enquiry get a proper answer?',
    short: 'Every enquiry answered and handed to your team',
    leak: 'A WhatsApp message lands at 10:40 PM. By morning the buyer has paid someone else.',
    fix: 'Enquiries answered from your approved prices at any hour, then handed to your team.',
    decide: 'Discounts and custom prices come to you.',
    covers: [
      'Replies on WhatsApp and your website from your approved prices and policies',
      'Questions it cannot answer handed to a person, with the full details',
      'Bookings, viewings and call-backs captured, not lost in a chat',
      'One inbox your team can see, so nobody answers twice',
    ],
    serviceId: 'commerce',
    heroEnd: 'the messages already on your phone.',
    heroLead:
      'We answer enquiries from your price list at any hour, and pass the tricky ones to you.',
  },
  {
    id: 'buy',
    number: '03',
    name: 'Buy from you',
    question: 'Do orders get taken properly and paid for?',
    short: 'Orders written down in full, payments checked',
    leak: 'The order lives in a chat thread. The size is missing and nobody is sure it was paid.',
    fix: 'Every order written down with the details complete and the payment checked.',
    decide: 'You confirm delivery dates and anything unusual.',
    covers: [
      'Orders recorded with every detail the job needs',
      'Payment links, with payment checked before anything ships',
      'Customer records and order history in one place',
      'Handovers between sales, production and delivery',
    ],
    serviceId: 'operations',
    heroEnd: 'the orders already in your chats.',
    heroLead:
      'We write each order down in full and check the payment before anything ships.',
  },
  {
    id: 'know',
    number: '04',
    name: 'Know what works',
    question: 'Which of this is earning you money?',
    short: 'One page of numbers a month, and what to fix next',
    leak: 'You paid for adverts last month and cannot tell which ones brought a single buyer.',
    fix: 'One page a month: what buyers asked, what converted and what to fix next.',
    decide: 'You choose what we fix next.',
    covers: [
      'A monthly page: enquiries, orders, where buyers came from',
      'What buyers asked most, in their own words',
      'What AI assistants said about you this month',
      'The next leak worth fixing, with a price before any work',
    ],
    serviceId: 'insight',
    heroEnd: 'the money you already spend on adverts.',
    heroLead:
      'We show you, on one page a month, which of it brings in buyers and what to fix next.',
  },
];

/**
 * One typical case per stage, told in four short steps on What we do
 * (26 Nov 2026). Each step carries one tag: the customer's moment, something
 * handled for the owner, or the one thing the owner decides. That is the
 * "AI prepares, a person decides" rule in words a shop owner reads at a
 * glance. A first version drew three lanes (automatic, AI desk, you) and the
 * founder found it confusing: a buyer does not care whether a script or a
 * model did a step, only whether they have to.
 *
 * Keep it honest. What is handled is answering from approved prices, drafting,
 * writing orders up and Paystack's own checks. Anything that goes public,
 * bends a price or commits to a date is tagged "You decide".
 */
export type StoryWho = 'customer' | 'handled' | 'you';

export const storyTags: Record<StoryWho, string> = {
  customer: 'Your customer',
  handled: 'Handled for you',
  you: 'You decide',
};

export const stageStories: Record<
  JourneyStage['id'],
  { caption: string; steps: { who: StoryWho; text: string }[] }
> = {
  find: {
    caption: 'A 2★ review',
    steps: [
      { who: 'customer', text: 'A buyer leaves a 2★ review on Google.' },
      { who: 'handled', text: 'A calm, honest reply is drafted for you.' },
      { who: 'you', text: 'You read it, change it if you like, and approve.' },
      { who: 'handled', text: 'It goes up on your profile.' },
    ],
  },
  reach: {
    caption: 'A WhatsApp message at 10:40 PM',
    steps: [
      {
        who: 'customer',
        text: 'Ada asks the price of a dining set on WhatsApp.',
      },
      {
        who: 'handled',
        text: 'She gets an answer from your price list, even at night.',
      },
      { who: 'you', text: 'She asks for a discount. That one comes to you.' },
      {
        who: 'handled',
        text: 'Your answer goes back to her and the order is written up.',
      },
    ],
  },
  buy: {
    caption: 'One order, from chat to packing',
    steps: [
      { who: 'customer', text: 'Tobi says yes to the order.' },
      {
        who: 'handled',
        text: 'The order is written up in full and a Paystack link is sent.',
      },
      {
        who: 'handled',
        text: 'Paystack confirms the payment. No screenshots to check.',
      },
      { who: 'you', text: 'You confirm the delivery date, and it is packed.' },
    ],
  },
  know: {
    caption: 'The end of the month',
    steps: [
      { who: 'customer', text: 'A month of enquiries, orders and adverts.' },
      {
        who: 'handled',
        text: 'Where buyers came from and what they asked, gathered for you.',
      },
      {
        who: 'handled',
        text: 'One page lands on your phone, with the next leak to fix.',
      },
      {
        who: 'you',
        text: 'You choose what we fix next, priced before any work.',
      },
    ],
  },
};

export const approach = [
  {
    number: '01',
    title: 'Find the leak',
    text: 'A free assessment of your business from the buyer’s side, to find where you lose the most customers.',
    lead: 'Start with where buyers slip away, not with what we could build.',
    detail:
      'We look at your listings, your replies, your order process and what Google and ChatGPT say about you. We agree the one leak worth fixing first, or tell you that nothing is.',
    output:
      'Your biggest leak, in plain words, and what fixing it would involve. Free.',
  },
  {
    number: '02',
    title: 'Agree the fix',
    text: 'Scope, price and timing written down and agreed before any work starts.',
    lead: 'One fix, one fixed price, written down.',
    detail:
      'We say what is included, what is not, what it depends on and how we will both know it works. You decide whether to go ahead.',
    output: 'A written scope and a fixed price.',
  },
  {
    number: '03',
    title: 'Build it and prove it',
    text: 'Build the fix on your own products and prices, and test it with the people who will use it.',
    lead: 'You see it working on your business before you rely on it.',
    detail:
      'We build, connect and test, using AI where it takes repetitive work off your team. Anything to do with money, prices or promises stays with a person.',
    output:
      'A working fix, tested against what we agreed, and your team shown how to run it.',
  },
  {
    number: '04',
    title: 'Look after the rest',
    text: 'Monthly care, monthly numbers, and the next stage of the journey when you are ready.',
    lead: 'Once the first fix works, we take on the next one.',
    detail:
      'Every month you get one page: what buyers asked, what converted and what to fix next. When the numbers say it is worth it, we price the next stage before doing any of it.',
    output: 'A monthly page of numbers and an agreed next step.',
  },
];

export const agencyDescription =
  'Aksen Labs looks after how customers find a business, reach it and buy from it. We start with a free assessment that finds where a business loses the most customers, fix that one thing at a fixed price, then take on the rest of the journey: online presence, enquiries, orders and a monthly page of numbers that shows what is working. AI does the repetitive work, such as answering routine questions and preparing orders; a person approves anything involving money, prices or promises. We work with businesses in Nigeria, Ghana and beyond, subject to project fit and delivery arrangements.';
