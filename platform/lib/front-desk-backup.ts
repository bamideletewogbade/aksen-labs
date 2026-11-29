/**
 * The front desk's backup mode: the same shop, answered without a model.
 *
 * The live desk runs on an AI model. When that model cannot be reached (a
 * missing or expired key, a provider outage, the hourly spend cap), a visitor
 * used to see "The front desk could not answer just now", on the first thing
 * the See it work page asks them to try. Decided 26 Nov 2026: a demonstration
 * never shows a visitor an error.
 *
 * So this answers from the same price list, delivery areas and order rules the
 * model's tools use (lib/front-desk.ts), and produces the same tool cards. It
 * is deliberately simple: it recognises prices, stock, delivery, an order and
 * the things only the owner decides. Anything else goes to the owner, which is
 * what a real front desk should do with a question it cannot answer, so even
 * the backup demonstrates the rule rather than breaking it.
 *
 * Pure functions, no network and no model, so it runs in the browser.
 */

import {
  catalogue,
  cedis,
  deliveryAreas,
  draftOrder,
  findDeliveryArea,
  searchCatalogue,
  shop,
  type HandoverReason,
  type OrderLine,
} from './front-desk';

export type BackupPart =
  | { type: 'text'; text: string }
  | {
      type:
        | 'tool-lookUpProducts'
        | 'tool-checkDelivery'
        | 'tool-prepareOrder'
        | 'tool-handToOwner';
      toolCallId: string;
      state: 'output-available';
      input: unknown;
      output: unknown;
    };

/** What the backup remembers across turns, so an order can be finished. */
export type BackupOrder = {
  lines: OrderLine[];
  area?: string;
  customerName?: string;
  phone?: string;
  address?: string;
};

let calls = 0;
const callId = () => `backup-${Date.now().toString(36)}-${(calls += 1)}`;

const tool = (
  name: 'lookUpProducts' | 'checkDelivery' | 'prepareOrder' | 'handToOwner',
  input: unknown,
  output: unknown,
): BackupPart => ({
  type: `tool-${name}`,
  toolCallId: callId(),
  state: 'output-available',
  input,
  output,
});

const say = (text: string): BackupPart => ({ type: 'text', text });

const handover = (reason: HandoverReason, message: string): BackupPart =>
  tool(
    'handToOwner',
    { reason, summary: message },
    {
      reason,
      summary: `Customer wrote: "${message.slice(0, 220)}"`,
      queuedFor: 'the owner',
      demo: true,
    },
  );

const lookUp = (query: string, items = searchCatalogue(query)): BackupPart =>
  tool(
    'lookUpProducts',
    { query },
    {
      items: items.map((item) => ({
        sku: item.sku,
        name: item.name,
        price: cedis(item.pricePesewas),
        inStock: item.inStock,
      })),
    },
  );

const patterns = {
  greeting: /^(hi|hello|hey|good (morning|afternoon|evening)|hiya)\b/,
  whatIsThis: /\b(what is this|are you (a )?(bot|real|human|ai)|who are you)\b/,
  discount:
    /\b(discount|cheaper|reduce|reduction|best price|last price|wholesale|bulk|deal|promo|free delivery)\b|\d+\s*%|\b(\w+ )?off\b/,
  complaint:
    /\b(refund|complain|complaint|broken|damaged|wrong (item|order)|never (came|arrived)|not happy|return)\b/,
  payment:
    /\b(paid|payment|sent the money|transfer(red)?|momo|mobile money|card (failed|declined))\b/,
  date: /\b(by|before|on) (monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|tonight)\b/,
  order:
    /\b(i want|i'd like|i would like|i'll take|i will take|order|buy|send me|get me|add)\b/,
  delivery: /\b(deliver|delivery|send (it )?to|ship|to my)\b/,
  stock: /\b(in stock|available|do you have|have you got|any)\b/,
  phone: /(\+?\d[\d\s-]{7,}\d)/,
  name: /\b(?:my name is|i am|i'm|this is|name:?)\s+([a-z][a-z'-]+(?:\s+[a-z][a-z'-]+)?)/i,
  address: /\b(?:address(?: is)?:?|at)\s+(\d+[^,.]{3,80})/i,
};

/** Sizes are not quantities: "the 1 litre shea" is one jar, not "1" of something. */
function quantityIn(chunk: string): number {
  const match =
    /\b(\d{1,3})\b(?!\s*(?:l\b|litre|liter|ltr|g\b|gram|ml|kg))/.exec(chunk);
  return match ? Number(match[1]) : 1;
}

/** The price list's keywords are singular: "tubs" should find "tub". */
const singular = (text: string) =>
  text.replace(/\b([a-z]{3,})s\b/g, (_, stem: string) => stem);

/** One line per product named, in the order the customer named them. */
function linesIn(text: string): OrderLine[] {
  const lines: OrderLine[] = [];
  for (const chunk of singular(text).split(/,|\band\b|\bplus\b|&/)) {
    const best = searchCatalogue(chunk)[0];
    if (!best || !chunk.trim()) continue;
    // "shea" alone matches both sizes; prefer the size the customer named.
    const sized = /\b5\s*(l|litre|liter)\b|\bbig\b/.test(chunk)
      ? catalogue.find((item) => item.sku === 'shea-5l')
      : /\b1\s*(l|litre|liter)\b|\bsmall\b/.test(chunk) &&
          best.sku.startsWith('shea')
        ? catalogue.find((item) => item.sku === 'shea-1l')
        : best;
    const item = sized ?? best;
    if (lines.some((line) => line.sku === item.sku)) continue;
    lines.push({ sku: item.sku, quantity: quantityIn(chunk) });
  }
  return lines;
}

/** The place after "to", "in" or "at", for a delivery area that is not listed. */
function placeIn(text: string): string | undefined {
  const match =
    /\b(?:to|in|at)\s+([a-z][a-z\s-]{2,30}?)(?:[,.?!]|$|\s+(?:please|for|by|and))/i.exec(
      text,
    );
  return match?.[1]?.trim();
}

const missingLine = (missing: string[]) =>
  missing.length === 1
    ? missing[0]
    : `${missing.slice(0, -1).join(', ')} and ${missing.at(-1)}`;

/**
 * One customer message in, the desk's reply out. `order` carries what has been
 * collected so far and is updated in place, so a follow-up such as "my name
 * is Ama, 024 555 0101" finishes the order the last message started.
 */
export function backupReply(message: string, order: BackupOrder): BackupPart[] {
  const text = message.trim();
  const lower = text.toLowerCase();
  const parts: BackupPart[] = [];

  if (patterns.whatIsThis.test(lower))
    return [
      say(
        `This is a demonstration of an Aksen Labs front desk on ${shop.name}, a made-up shop. The same setup runs on a real shop's prices, delivery areas and wording. Ask me anything a customer would.`,
      ),
    ];

  // The things only the owner decides go first, whatever else is in the message.
  const mentioned = linesIn(lower);
  const bulk = mentioned.some((line) => line.quantity > 10);
  if (patterns.discount.test(lower) || bulk) {
    if (mentioned.length)
      parts.push(
        lookUp(
          text,
          mentioned
            .map((line) => catalogue.find((item) => item.sku === line.sku))
            .filter((item) => item !== undefined),
        ),
      );
    parts.push(handover('discount or special request', text));
    parts.push(
      say(
        'Discounts and bulk prices are the owner’s call, so I have passed your message on with the details. They will reply to you directly.',
      ),
    );
    return parts;
  }
  if (patterns.complaint.test(lower))
    return [
      handover('complaint or refund', text),
      say(
        'I am sorry about that. I have passed this straight to the owner, who handles anything like this personally, and they will reply to you soon.',
      ),
    ];
  if (patterns.payment.test(lower) && !patterns.order.test(lower))
    return [
      handover('payment problem', text),
      say(
        'I cannot see payments, so I have passed this to the owner to check. They will confirm with you directly.',
      ),
    ];
  if (patterns.date.test(lower))
    return [
      handover('a date or time not already offered', text),
      say(
        'I can only offer the delivery times on our list, so I have asked the owner about that date. They will reply to you directly.',
      ),
    ];

  // Details for an order already started.
  const phone = patterns.phone.exec(text)?.[1]?.trim();
  const name = patterns.name.exec(text)?.[1]?.trim();
  const address = patterns.address.exec(text)?.[1]?.trim();
  const area = findDeliveryArea(lower);
  if (phone) order.phone = phone;
  if (name) order.customerName = name;
  if (address) order.address = address;
  if (area) order.area = area.area;
  // A reply to "I need a name, a number and the address" usually just lists
  // them: "Ama Mensah, 024 555 0101, 12 Palm Street". Read it that way when
  // an order is waiting on exactly those details.
  if (order.lines.length && phone) {
    for (const segment of text.split(',').map((s) => s.trim())) {
      if (segment === phone || segment.includes(phone)) continue;
      if (!order.customerName && /^[a-z][a-z' -]{1,40}$/i.test(segment))
        order.customerName = segment;
      else if (
        !order.address &&
        /\d/.test(segment) &&
        /[a-z]{3,}/i.test(segment)
      )
        order.address = segment;
    }
  }

  const wantsDelivery = patterns.delivery.test(lower);
  const unlistedPlace = !area && wantsDelivery ? placeIn(text) : undefined;

  // Prices and stock.
  if (mentioned.length) {
    parts.push(
      lookUp(
        text,
        mentioned
          .map((line) => catalogue.find((item) => item.sku === line.sku))
          .filter((item) => item !== undefined),
      ),
    );
  }

  // Delivery.
  if (area)
    parts.push(
      tool(
        'checkDelivery',
        { place: text },
        { area: area.area, fee: cedis(area.feePesewas), days: area.days },
      ),
    );
  else if (unlistedPlace) {
    parts.push(
      tool(
        'checkDelivery',
        { place: unlistedPlace },
        { area: null, listedAreas: deliveryAreas.map((a) => a.area) },
      ),
    );
    parts.push(handover('delivery outside the listed areas', text));
  }

  // An order: something to buy now, or details for one already started.
  const ordering =
    patterns.order.test(lower) ||
    (mentioned.length > 1 && (area || wantsDelivery)) ||
    (order.lines.length > 0 && Boolean(phone || name || address || area));
  if (ordering && mentioned.length) {
    const outOfStock = mentioned.filter(
      (line) => !catalogue.find((item) => item.sku === line.sku)?.inStock,
    );
    order.lines = mentioned.filter((line) => !outOfStock.includes(line));
  }
  if (ordering && order.lines.length) {
    const draft = draftOrder({ ...order, area: order.area });
    parts.push(tool('prepareOrder', { ...order }, draft));
    parts.push(
      say(
        draft.ready
          ? 'Your order is written up. In the live shop a Paystack payment link, for mobile money or card, comes next. In this demonstration nothing is sent.'
          : `I have written that up${draft.total ? `, ${draft.total} with delivery` : ''}. To finish it I just need ${missingLine(draft.missing)}. Made-up details are fine.`,
      ),
    );
    return parts;
  }

  // A question rather than an order.
  if (mentioned.length) {
    const items = mentioned
      .map((line) => catalogue.find((item) => item.sku === line.sku))
      .filter((item) => item !== undefined);
    const inStock = items.filter((item) => item.inStock);
    const out = items.filter((item) => !item.inStock);
    const sentences = [
      inStock.length
        ? `${inStock.map((item) => `${item.name} is ${cedis(item.pricePesewas)}`).join(', and ')}${inStock.length === 1 ? ', and it is in stock' : ', all in stock'}.`
        : '',
      out.length
        ? `${out.map((item) => item.name).join(' and ')} ${out.length === 1 ? 'is' : 'are'} out of stock at the moment.`
        : '',
      area
        ? `Delivery to ${area.area} is ${cedis(area.feePesewas)}, ${area.days}.`
        : '',
      unlistedPlace
        ? `${unlistedPlace} is outside our listed areas, so I have asked the owner for that fee.`
        : '',
      inStock.length ? 'Would you like me to write up an order?' : '',
    ].filter(Boolean);
    parts.push(say(sentences.join(' ')));
    return parts;
  }

  if (area) {
    parts.push(
      say(
        `Delivery to ${area.area} is ${cedis(area.feePesewas)}, ${area.days}. What would you like to order?`,
      ),
    );
    return parts;
  }
  if (unlistedPlace) {
    parts.push(
      say(
        `${unlistedPlace} is outside our listed areas, so I have asked the owner for that fee. They will reply to you directly.`,
      ),
    );
    return parts;
  }

  if (patterns.greeting.test(lower) || patterns.stock.test(lower))
    return [
      lookUp(''),
      say(
        `Welcome to ${shop.name}. Here is what we have today. I can check a price, work out delivery or write up an order for you.`,
      ),
    ];

  // Anything else: a real front desk passes it on rather than guessing.
  return [
    handover('anything it is unsure about', text),
    say(
      'I am not sure about that one, so I have passed your message to the owner rather than guess. They will reply to you directly. Meanwhile I can check prices, stock and delivery.',
    ),
  ];
}
