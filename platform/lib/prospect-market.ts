/**
 * Where a lead search looks, and which country a saved lead belongs to.
 *
 * The search used to be one free-text brief with Ghana written into the
 * default, the presets and the "sharpen" rewrite, so moving to Lagos still
 * found Accra businesses. Now the brief is written from two answers, a place
 * and a kind of business, and every saved lead carries its country so the
 * queue can show the market being worked rather than the one left behind.
 *
 * No imports, so the tests can load it on its own.
 */

export const MARKETS = {
  NG: 'Nigeria',
  GH: 'Ghana',
} as const;
export type Market = keyof typeof MARKETS;

export function isMarket(value: unknown): value is Market {
  return typeof value === 'string' && value in MARKETS;
}

/** The places offered in the search. Any other place still works as text. */
export const PLACES: { place: string; market: Market }[] = [
  { place: 'Lagos, Nigeria', market: 'NG' },
  { place: 'Abuja, Nigeria', market: 'NG' },
  { place: 'Port Harcourt, Nigeria', market: 'NG' },
  { place: 'Ibadan, Nigeria', market: 'NG' },
  { place: 'Nigeria', market: 'NG' },
  { place: 'Accra, Ghana', market: 'GH' },
  { place: 'Tema, Ghana', market: 'GH' },
  { place: 'Kumasi, Ghana', market: 'GH' },
  { place: 'Ghana', market: 'GH' },
];

export const DEFAULT_PLACE = 'Lagos, Nigeria';

/** Starting points for the business type, worded the way an owner would say them. */
export const BUSINESS_KINDS = [
  'Furniture and interior makers',
  'Logistics and clearing agents',
  'Wholesalers and distributors',
  'Private clinics and diagnostic labs',
  'Real estate developers',
  'Fashion and beauty brands',
  'Private schools',
];

const SIGNS: Record<Market, RegExp> = {
  NG: /\b(nigeria|nigerian|lagos|abuja|ikeja|lekki|ibadan|port harcourt|kano|enugu)\b/gi,
  GH: /\b(ghana|ghanaian|accra|tema|kumasi|takoradi|east legon|osu)\b/gi,
};

/**
 * The country a piece of text is about, by which country's places it names
 * more often. A tie or no mention gives null rather than a guess.
 */
export function marketFromText(text: string): Market | null {
  const count = (market: Market) => text.match(SIGNS[market])?.length ?? 0;
  const ng = count('NG');
  const gh = count('GH');
  if (ng === gh) return null;
  return ng > gh ? 'NG' : 'GH';
}

type LeadLike = {
  domain?: string;
  data?: {
    market?: unknown;
    description?: string;
    opportunity?: string;
    contacts?: { kind?: string; value?: string }[];
  };
};

/**
 * A saved lead's country. Leads saved since markets existed carry it; older
 * ones are read from the strongest evidence first: the web address, then a
 * phone number's country code, then the places their description names.
 */
export function leadMarket(lead: LeadLike): Market | null {
  const stored = lead.data?.market;
  if (isMarket(stored)) return stored;
  const domain = (lead.domain || '').toLowerCase();
  if (domain.endsWith('.ng')) return 'NG';
  if (domain.endsWith('.gh')) return 'GH';
  const contacts = Array.isArray(lead.data?.contacts) ? lead.data.contacts : [];
  for (const contact of contacts) {
    if (contact?.kind !== 'phone') continue;
    const digits = String(contact.value || '').replace(/[^\d+]/g, '');
    if (/^(\+|00)?234/.test(digits)) return 'NG';
    if (/^(\+|00)?233/.test(digits)) return 'GH';
  }
  return marketFromText(
    `${lead.data?.description || ''} ${lead.data?.opportunity || ''}`,
  );
}

export function marketOfPlace(place: string): Market | null {
  return (
    PLACES.find((option) => option.place === place)?.market ??
    marketFromText(place)
  );
}

/** The country part of a place, for the line that keeps results inside it. */
function country(place: string) {
  const market = marketOfPlace(place);
  return market ? MARKETS[market] : place.split(',').pop()?.trim() || place;
}

/**
 * The search brief, written from the two answers. The first line is the one
 * parseBrief reads back, so keep its wording in step with the pattern there.
 */
export function buildBrief(kind: string, place: string): string {
  const what = kind.trim() || 'Established businesses';
  const where = place.trim() || DEFAULT_PLACE;
  return `## Objective
Find ${what.charAt(0).toLowerCase() + what.slice(1)} in ${where}.

## Good fit
- An official company website we can check
- A public phone number or business email
- Enough enquiries or orders that replying, quoting and invoicing take real time

## Avoid
- Directories, marketplaces and pages that exist only on social media
- Multinationals and government bodies
- Businesses based outside ${country(where)}`;
}

/**
 * The two answers back out of a saved brief, so the form opens on what was
 * last searched. A brief written by hand that does not follow the pattern
 * gives empty answers and is kept as it is.
 */
export function parseBrief(brief: string): { kind: string; place: string } {
  const line = brief.match(/^Find (.+?) in ([^\n.]+)\.\s*$/m);
  if (!line) return { kind: '', place: '' };
  const kind = line[1].replace(/\s+(operating|based|located)$/i, '').trim();
  return {
    kind: kind.charAt(0).toUpperCase() + kind.slice(1),
    place: line[2].trim(),
  };
}
