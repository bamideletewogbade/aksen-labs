// Run: node tests/front-desk-backup.mjs
//
// When the live front desk cannot reach its model, the backup answers instead
// (decided 26 Nov 2026: a demonstration never shows a visitor an error). These
// checks hold it to the same rules as the live agent: prices and totals come
// from the list, and anything only the owner decides goes to the owner.
process.on('uncaughtException', (error) => {
  console.error('Test failed:', error.message);
  process.exitCode = 1;
});
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const asModule = (file) =>
  'data:text/javascript;base64,' +
  Buffer.from(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2023,
      },
    }).outputText,
  ).toString('base64');

const deskUrl = asModule('lib/front-desk.ts');
const backupSource = ts
  .transpileModule(fs.readFileSync('lib/front-desk-backup.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2023,
    },
  })
  .outputText.replace(/from ['"]\.\/front-desk['"]/g, `from '${deskUrl}'`);
const { backupReply } = await import(
  'data:text/javascript;base64,' + Buffer.from(backupSource).toString('base64')
);

const tools = (parts) =>
  parts.filter((p) => p.type !== 'text').map((p) => p.type.slice(5));
const said = (parts) =>
  parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text)
    .join(' ');

// ---- the four starters on the page all get a real answer ----

let order = { lines: [] };
let reply = backupReply(
  'Do you have the big shea butter? How much to Spintex?',
  order,
);
assert.deepEqual(tools(reply), ['lookUpProducts', 'checkDelivery']);
assert.match(said(reply), /GHS 480/);
assert.match(said(reply), /GHS 30/);

order = { lines: [] };
reply = backupReply(
  'I want 2 black soaps and the 1 litre shea, delivery to Tema',
  order,
);
assert.deepEqual(tools(reply), [
  'lookUpProducts',
  'checkDelivery',
  'prepareOrder',
]);
const written = reply.find((p) => p.type === 'tool-prepareOrder').output;
// 2 x GHS 45 + GHS 110 + GHS 40 delivery, added up by code, not by a model.
assert.equal(written.total, 'GHS 240');
assert.deepEqual(
  written.lines.map((l) => [l.sku, l.quantity]),
  [
    ['soap-500', 2],
    ['shea-1l', 1],
  ],
);
assert.equal(written.ready, false);

// A plain reply with the missing details finishes the same order.
reply = backupReply('Ama Mensah, 024 555 0101, 12 Palm Street', order);
const finished = reply.find((p) => p.type === 'tool-prepareOrder').output;
assert.equal(finished.ready, true);
assert.match(said(reply), /nothing is sent/);

order = { lines: [] };
reply = backupReply('Can you do 20 tubs at a discount for my salon?', order);
assert.ok(tools(reply).includes('handToOwner'));
assert.equal(
  reply.find((p) => p.type === 'tool-handToOwner').output.reason,
  'discount or special request',
);
assert.doesNotMatch(said(reply), /\d+%|GHS \d+ off/);

reply = backupReply('Is coconut oil in stock?', { lines: [] });
assert.match(said(reply), /out of stock/);

// ---- what only the owner decides always goes to the owner ----

for (const [message, reason] of [
  ['Can I get 10% off if I pay today?', 'discount or special request'],
  ['Any chance of free delivery?', 'discount or special request'],
  ['I want a refund, the soap was broken', 'complaint or refund'],
  ['I paid by momo but nobody confirmed', 'payment problem'],
  ['Can you deliver by Saturday?', 'a date or time not already offered'],
  ['Do you sell wigs?', 'anything it is unsure about'],
]) {
  const parts = backupReply(message, { lines: [] });
  assert.equal(
    parts.find((p) => p.type === 'tool-handToOwner')?.output.reason,
    reason,
    message,
  );
}

// An area the shop does not list is the owner's to price.
reply = backupReply('How much is delivery to Kumasi?', { lines: [] });
assert.ok(tools(reply).includes('handToOwner'));
assert.doesNotMatch(said(reply), /GHS/);

// It never claims a payment, a confirmation or a sent message.
for (const message of [
  'I want 1 big shea to Osu',
  'hello',
  'what is this?',
  'Can I get it cheaper?',
]) {
  assert.doesNotMatch(
    said(backupReply(message, { lines: [] })),
    /\b(payment (was )?received|order (is )?confirmed|I have sent|booked a rider)\b/i,
    message,
  );
}

console.log(
  'PASS: front desk backup answers starters, finishes orders, hands over what the owner decides.',
);
