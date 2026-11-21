// Loads a hand-researched outreach list into the Lead Scout queue.
//
// Run from the platform directory:
//   node scripts/import-outreach-list.mjs <list.json>          # writes
//   node scripts/import-outreach-list.mjs <list.json> --dry    # shows what it would write
//
// The admin importer only takes a website, an email and a phone, and keys every
// lead on its website's hostname. Most of the businesses worth messaging here
// sell from an Instagram page with no website, so through the importer they
// would all share the key "instagram.com" and each one would overwrite the last.
// This keys a social-only business on its profile path instead, and keeps the
// Instagram details, the people to ask for and the drafted messages that the
// founder sends by hand.
//
// Leads land as shortlisted, not new: new leads are set aside automatically if
// nobody reviews them in time, and these were reviewed while they were written.
// Nothing here contacts anyone. The drafts are text for a person to send.
import fs from 'node:fs';
import { neon } from '@neondatabase/serverless';

const [file, ...flags] = process.argv.slice(2);
const dry = flags.includes('--dry');
if (!file) {
  console.error(
    'Usage: node scripts/import-outreach-list.mjs <list.json> [--dry]',
  );
  process.exit(1);
}

const SOCIAL_HOSTS = [
  'instagram.com',
  'facebook.com',
  'tiktok.com',
  'linkedin.com',
  'x.com',
];
const KINDS = [
  'email',
  'phone',
  'whatsapp',
  'instagram',
  'facebook',
  'tiktok',
  'linkedin',
  'x',
];
const MARKETS = ['NG', 'GH'];

function leadKey(website) {
  const url = new URL(website);
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  if (!SOCIAL_HOSTS.includes(host)) return host;
  const first = url.pathname.split('/').filter(Boolean)[0];
  if (!first) throw new Error(`A social URL needs a profile path: ${website}`);
  return `${host}/${first.toLowerCase()}`;
}

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function clean(raw, index) {
  const where = `lead ${index + 1} (${raw?.company || 'no name'})`;
  const company = text(raw.company, 160);
  if (!company) throw new Error(`${where}: company is required.`);
  const handle = text(raw.instagram, 60).replace(/^@/, '');
  const website =
    text(raw.website, 500) ||
    (handle ? `https://www.instagram.com/${handle}/` : '');
  if (!/^https?:\/\//.test(website))
    throw new Error(`${where}: needs a website or an Instagram handle.`);
  if (raw.market && !MARKETS.includes(raw.market))
    throw new Error(`${where}: market must be NG or GH.`);

  const contacts = (raw.contacts || []).map((c) => {
    if (!KINDS.includes(c.kind))
      throw new Error(`${where}: unknown contact kind "${c.kind}".`);
    const value = text(c.value, 200);
    if (!value) throw new Error(`${where}: empty ${c.kind} contact.`);
    return {
      kind: c.kind,
      value,
      source: text(c.source, 500) || website,
      excerpt: text(c.excerpt || c.value, 300),
    };
  });
  const people = (raw.people || []).map((p) => ({
    name: text(p.name, 120),
    role: text(p.role, 120),
    source: text(p.source, 500),
    confirmed: p.confirmed !== false,
  }));
  const o = raw.outreach || {};
  const outreach = {
    channel: text(o.channel, 40),
    opener: text(o.opener, 1500),
    followUp: text(o.followUp, 800),
    close: text(o.close, 800),
    hold: text(o.hold, 300),
  };
  // House voice, enforced here because these go out under the founder's name.
  for (const [field, value] of Object.entries(outreach))
    if (/—/.test(value))
      throw new Error(`${where}: outreach.${field} contains an em dash.`);

  const sources = (raw.sources || []).map((s) => ({
    url: text(s.url, 500),
    title: text(s.title, 200) || company,
    content: text(s.content, 1500),
  }));
  return {
    company,
    website,
    domain: leadKey(website),
    data: {
      company,
      website,
      domain: leadKey(website),
      description: text(raw.description, 1000),
      opportunity: text(raw.opportunity, 1000),
      contacts,
      sources: sources.length
        ? sources
        : [
            {
              url: website,
              title: company,
              content: text(raw.description, 1500),
            },
          ],
      people,
      outreach,
      segment: text(raw.segment, 60),
      city: text(raw.city, 80),
      instagram: raw.instagramProfile || undefined,
      ...(raw.market ? { market: raw.market } : {}),
      importedFrom: file.replace(/\\/g, '/').split('/').pop(),
      checkedAt: text(raw.checkedAt, 40) || new Date().toISOString(),
    },
  };
}

const list = JSON.parse(fs.readFileSync(file, 'utf8'));
const leads = (Array.isArray(list) ? list : list.leads).map(clean);
const keys = new Set();
for (const lead of leads) {
  if (keys.has(lead.domain))
    throw new Error(`Two leads share the key ${lead.domain}.`);
  keys.add(lead.domain);
}

if (dry) {
  for (const lead of leads)
    console.log(
      `${lead.domain.padEnd(42)} ${lead.company} · ${lead.data.contacts.length} contacts · ${lead.data.people.length} people${lead.data.outreach.hold ? ' · HOLD' : ''}`,
    );
  console.log(`\n${leads.length} leads checked. Nothing written (--dry).`);
  process.exit(0);
}

process.loadEnvFile('.env');
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set.');
const q = neon(process.env.DATABASE_URL);

// The queue belongs to one admin. Guessing between several would put a list in
// the wrong person's queue, so more than one stops the import.
const campaigns = await q.query(
  'SELECT id, owner_id FROM prospect_campaigns LIMIT 2',
);
if (campaigns.length !== 1)
  throw new Error(
    `Expected one Lead Scout campaign, found ${campaigns.length}. Open /admin/prospects once, then rerun.`,
  );
const { id: campaignId, owner_id: ownerId } = campaigns[0];

let added = 0;
let updated = 0;
for (const lead of leads) {
  const rows = await q.query(
    `INSERT INTO prospect_leads(id, owner_id, campaign_id, company, website, domain, data, status)
     VALUES($1, $2, $3, $4, $5, $6, $7::jsonb, 'shortlisted')
     ON CONFLICT(owner_id, domain) DO UPDATE
       SET company = EXCLUDED.company,
           website = EXCLUDED.website,
           data = prospect_leads.data || EXCLUDED.data,
           status = CASE WHEN prospect_leads.status = 'new' THEN 'shortlisted' ELSE prospect_leads.status END,
           updated_at = now()
     RETURNING (xmax = 0) AS inserted`,
    [
      crypto.randomUUID(),
      ownerId,
      campaignId,
      lead.company,
      lead.website,
      lead.domain,
      JSON.stringify(lead.data),
    ],
  );
  if (rows[0]?.inserted) added++;
  else updated++;
}

await q.query(
  `INSERT INTO audit_events(id, actor_id, actor_type, action, entity_type, entity_id, details)
   VALUES($1, $2, 'user', 'prospect.list_imported', 'prospect_batch', $3, $4::jsonb)`,
  [
    crypto.randomUUID(),
    ownerId,
    campaignId,
    JSON.stringify({ file: leads[0]?.data.importedFrom, added, updated }),
  ],
);
console.log(
  `${added} added, ${updated} updated, from ${leads.length} in the list.`,
);
