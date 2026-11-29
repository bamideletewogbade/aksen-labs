# Aksen Labs messaging

**Updated 26 November 2026 by founder decision.** Aksen Labs now operates from Lagos, Nigeria, and has adopted the identity below. This replaces the 7 September version (category-led, Ghana-based), which stays in git history. It does not amend accepted client terms. The live website still carries the September copy until it is updated; the implementation map at the end lists where.

## Identity

**What we do, in one line:** Aksen Labs looks after how customers find you, reach you and buy from you.

**How we work:** we start by finding where a business loses the most customers, fix that one thing first at a fixed price, then take on the rest. One team instead of four vendors.

**Where the line is:** AI handles the repetitive work. A person approves anything to do with money, prices or promises. This is how the product behaves, not only how we talk about it.

**Tagline:** Found. Trusted. Chosen.

**Mission:** Help African businesses prosper through the effective use of technology.

**Category:** Digital transformation is the market we sell into. It is not how we open. Lead with the customer journey and the owner's own problem.

**Base:** Lagos, Nigeria. We also serve clients in Ghana and are open to businesses elsewhere in Africa and beyond where we can deliver. Do not claim offices, team members, customers or coverage that do not exist.

**Company and products:** Aksen Labs is the parent company. Client services, the learnwithbishop education branch and vertical products sit underneath it. A named product may use "by Aksen Labs" when it is a real offering. Describe everything by its actual status.

## Why end to end, and why one door

Lagos competitors each sell one piece: a WhatsApp AI agent (Iroko Digital, Elitech Hub, MetroHyp), an AI visibility audit (Devcommx and freelancers), a store app (Bumpa). Meta now gives owners a basic WhatsApp agent for free. A single-feature identity puts Aksen in a price fight with all of them, and the feature gets cheaper every year.

An owner-led business does not want to hire a web developer, a bot vendor and an SEO freelancer and then connect them. Looking after the whole customer journey is the real value, and the monthly retainer is where it pays.

But "we do everything" from a new firm sounds like every agency, and handing a stranger your website, chats, orders and payments is a big leap. So the identity is end to end and the sale is one step: pitch the journey, sell the biggest leak, grow from the first result.

## The customer journey (what we look after)

| Stage | The owner's question | What we do | Capability area |
|---|---|---|---|
| **Find you** | Can buyers find us and trust what they see? | Website or shop, Google profile, reviews, what ChatGPT and Google tell buyers about the business | Customer experience and commerce |
| **Reach you** | Does every enquiry get a proper answer, even at 11pm? | Enquiries answered on WhatsApp and the web from approved information, qualified, handed to the team | Customer experience and commerce; Business systems |
| **Buy from you** | Do orders get taken properly and paid for? | Orders written down with the details complete, payments checked, records the team can see | Business systems and operations |
| **Know what's working** | Which of this is earning us money? | A monthly view of what buyers asked, what converted and what to fix next | Data and business insight |

New products and custom applications (the fourth capability area) are for clients who need something that does not exist yet. They are scoped separately and are not the opening offer.

## Copy for use

### When someone asks "what does Aksen Labs do?"

We look after how customers find you, reach you and buy from you: your online presence, your enquiries, your orders. We start by finding where you're losing the most customers and fixing that first, then take on the rest. AI handles the repetitive work; you approve anything to do with money or promises.

### The 30-second pitch

Most businesses we look at are losing customers somewhere: buyers can't find them online, messages go unanswered at night, or orders get lost in WhatsApp. We find your biggest leak for free, fix it at a fixed price, and show you the numbers every month. When that's working, we take on the next part, so you have one team instead of four vendors.

### Homepage hero

Descriptor: For businesses that sell on WhatsApp, Instagram & the web

(The founder asked on 26 November 2026 for the city not to show on the homepage hero, the footer or the page metadata. Use the tagline there instead.)

Headline: More customers from the demand you already have.

Supporting copy: We look after how customers find you, reach you and buy from you. We start with the one place you're losing the most customers, fix it, and show you the numbers every month.

Primary action: Find my biggest leak (free)

Secondary action: See how it works

### One sentence

Aksen Labs looks after how customers find, reach and buy from African businesses, starting with the one place each business loses the most customers.

### Company profile

Aksen Labs is a Lagos-based company that looks after how customers find a business, reach it and buy from it. We start every engagement with a free assessment that finds where buyers slip away, fix the biggest leak at a fixed price, then take on the rest of the journey: online presence, enquiries, orders and the monthly numbers that show what is working. AI does the repetitive work. The owner and their team approve anything to do with money, prices or promises.

### Short bio

We look after how customers find you, reach you and buy from you. Based in Lagos.

### LinkedIn headline

Aksen Labs · Helping businesses get found, trusted and chosen · Lagos

### Geographic line

Based in Lagos. Working with businesses in Nigeria, Ghana and beyond, wherever we can deliver.

### Metadata

Title: Aksen Labs | Get found, trusted and chosen

Description: Aksen Labs looks after how customers find you, reach you and buy from you. Free assessment, fixed-price fixes, monthly proof.

### What AI adds

AI answers the repetitive questions, prepares orders and drafts, and keeps the records tidy, at any hour. It does not set prices, take payments or make promises. Your team keeps the relationships and the decisions.

## The TFS example

Use internally: The Frame Shop shows the journey in one client: three Lagos decor brands, one WhatsApp number, no website. Finding, reaching and buying all leak at once.

Status: a ₦150,000 deposit was founder-reported on 21 November 2026. There is still no signed scope, acceptance or permission to publish. Do not use TFS publicly until the operating brief says otherwise.

## Public journey implementation map

The site still carries the 7 September copy. These files need the new identity when the website is next updated:

| Local file under platform | Change required |
|---|---|
| app/page.tsx | New hero and one-liner; the journey (find, reach, buy, know) as the structure; the WhatsApp order story stays as the worked example |
| app/layout.tsx | Title, description, Open Graph and Twitter metadata from the Metadata section above |
| components/site-chrome.tsx | Primary action becomes the free assessment |
| app/solutions/page.tsx | Group the four capability areas under the journey stages |
| app/how-it-works/page.tsx | Free assessment, one fixed-price fix, then monthly care and the next stage |
| app/about and footer | Base is Lagos; Ghana as a served market |
| components/aksen-guide.tsx and app/api/chat/route.ts | Update intro, system prompt and fallbacks from the guide brief below |

Do not rename a link to imply capabilities its destination does not explain.

Intake opener: Where do you think you're losing customers?

Suggested choices: People can't find us online; Messages and enquiries go unanswered; Orders get lost or mixed up; We don't know what's working; Something else; Help me work out where to start.

## Guide knowledge brief

Aksen Labs is a Lagos-based company that looks after how customers find a business, reach it and buy from it. It starts with a free assessment that finds the biggest leak, fixes that at a fixed price, then takes on the rest. AI does the repetitive work and a person approves anything involving money, prices or promises. Begin by asking where the visitor thinks they lose customers. Suggest the free assessment or a relevant stage of the journey. Do not force every need into an AI agent. Do not invent clients, completed projects, integrations, prices, offices or results. TFS is not a public example.

Suggested starters: Where could my business be losing customers? Can you help with WhatsApp orders? What do ChatGPT and Google say about my business? Where should we start?

Unconfigured or error fallback: Aksen helps businesses get found, answer every enquiry and take orders properly, starting with the one place they lose the most customers. Tell us where you think that is.

## Claims and message discipline

- Lead with the customer's problem and the journey, never the technology. "AI" is how we work, not what we sell.
- Pitch the journey, sell one step. Never open with "we do everything".
- No customer claims, testimonials, logos or percentages without evidence and written permission.
- No absolutes: never misses an order, replaces your staff, guaranteed growth, guaranteed AI mentions, leading across Africa.
- Describe products and tools by their actual maturity. The AI visibility check is currently done by hand as part of the assessment, not a product.
- Separate implementation fees, monthly care and third-party running costs (Meta message fees, AI usage).
- No em dashes and no AI-stock phrasing.

## Validation

Test the one-liner with reachable owners in Lagos first, then Ghana. Ask before explaining: what does Aksen do, what would you hire it for, what would you need to see before trusting us. Record answers verbatim in `Docs/Owner-Conversations.md`. If owners describe the problem in different words, the copy changes.

Research basis: research/positioning-2026-09-07 for the September version; competitor scan of Lagos, African and global players on 26 November 2026 (Iroko Digital, Elitech Hub, MetroHyp, AELIONIX, Devcommx, Bumpa, Flowcart, Meta's WhatsApp Business AI).
