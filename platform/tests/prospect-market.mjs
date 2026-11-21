// Run: node tests/prospect-market.mjs
//
// The search brief is written from two answers and read back into them, and
// every saved lead is placed in a country. If the round trip drifts, the form
// opens on the wrong search; if the country is wrong, the queue shows the
// market that was left behind, which is the problem this exists to fix.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const {
  buildBrief,
  parseBrief,
  leadMarket,
  marketFromText,
  marketOfPlace,
  PLACES,
} = await import(
  'data:text/javascript;base64,' +
    Buffer.from(
      ts.transpileModule(fs.readFileSync('lib/prospect-market.ts', 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText,
    ).toString('base64')
);

// ---- the brief round-trips through its two answers ----
for (const { place } of PLACES) {
  const brief = buildBrief('Furniture and interior makers', place);
  assert.deepEqual(parseBrief(brief), {
    kind: 'Furniture and interior makers',
    place,
  });
}
const lagos = buildBrief('Private schools', 'Lagos, Nigeria');
assert.match(lagos, /Find private schools in Lagos, Nigeria\./);
assert.match(lagos, /outside Nigeria/);
assert.equal(marketFromText(lagos), 'NG', 'a Lagos brief must stamp Nigeria');
assert.equal(marketFromText(buildBrief('Clinics', 'Accra, Ghana')), 'GH');

// The brief saved before this existed still opens on its place.
const old =
  '## Objective\nFind established B2B service providers, logistics operators, commercial distributors, and professional businesses operating in Accra, Ghana.\n\n## Target Profiles\n- x';
assert.equal(parseBrief(old).place, 'Accra, Ghana');
assert.ok(!parseBrief(old).kind.endsWith('operating'));
// A hand-written brief gives empty answers rather than a wrong guess.
assert.deepEqual(parseBrief('Shops near the stadium'), { kind: '', place: '' });

// ---- places ----
assert.equal(marketOfPlace('Abuja, Nigeria'), 'NG');
assert.equal(marketOfPlace('Kumasi, Ghana'), 'GH');
assert.equal(marketOfPlace('Enugu'), 'NG', 'an unlisted place is read as text');
assert.equal(marketOfPlace('Nairobi, Kenya'), null);

// ---- a lead's country, strongest evidence first ----
assert.equal(leadMarket({ domain: 'h-yfurniture.ng', data: {} }), 'NG');
assert.equal(leadMarket({ domain: 'jonmoore.com.gh', data: {} }), 'GH');
assert.equal(
  leadMarket({
    domain: 'example.com',
    data: { contacts: [{ kind: 'phone', value: '+234 803 000 0000' }] },
  }),
  'NG',
);
assert.equal(
  leadMarket({
    domain: 'example.com',
    data: { contacts: [{ kind: 'phone', value: '00233 20 000 0000' }] },
  }),
  'GH',
);
assert.equal(
  leadMarket({
    domain: 'example.ng',
    data: { market: 'GH' },
  }),
  'GH',
  'a stamped country wins over the address',
);
assert.equal(
  leadMarket({
    domain: 'example.com',
    data: { description: 'A Lagos logistics firm with depots in Ikeja' },
  }),
  'NG',
);
assert.equal(
  leadMarket({
    domain: 'example.com',
    data: { description: 'Serving Accra and Lagos' },
  }),
  null,
  'an even mention is unknown, not a guess',
);
assert.equal(leadMarket({ domain: 'x.com', data: { market: 'KE' } }), null);
assert.doesNotThrow(() => leadMarket({}));

console.log('prospect-market: all checks passed');
