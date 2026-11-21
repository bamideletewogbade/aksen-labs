// A small provider contract check. It sends synthetic concepts only and prints no credentials.
// TypeSafe directly when its key is set, otherwise the gateway's TypeSafe-compatible API, as lib/jev.ts does.
process.loadEnvFile('.env');
const directKey = process.env.TYPESAFE_API_KEY;
const gatewayKey = process.env.AI_GATEWAY_API_KEY;
const provider = directKey ? 'typesafe' : gatewayKey ? 'gateway' : 'none';
if (provider === 'none') throw new Error('Set TYPESAFE_API_KEY or AI_GATEWAY_API_KEY.');
const response = await fetch(provider === 'typesafe' ? 'https://api.typesafe.ai/v1/systemone' : 'https://ai-gateway.vercel.sh/typesafe/v1/systemone', {
  method: 'POST', signal: AbortSignal.timeout(15_000),
  headers: { Authorization: 'Bearer ' + (directKey || gatewayKey), 'Content-Type': 'application/json' },
  body: JSON.stringify({ model: provider === 'typesafe' ? 'jev-latest' : process.env.AI_GATEWAY_JEV_MODEL || 'liquid/d1-ultra',
    state: { ownTake: 'Explain a practical AI concept using one simple action.', concepts: [
      { title: 'A', ownAngle: 'Define a term', businessExample: 'A shop reads a definition' },
      { title: 'B', ownAngle: 'Test a customer support workflow', businessExample: 'A shop lists five common questions and checks AI answers with a person' },
      { title: 'C', ownAngle: 'Discuss model news', businessExample: 'A shop reads a headline' },
    ] },
    questions: {
      founder_fit: { type: 'choice', instructions: 'Which concept best reflects ownTake?', criteria: { angle_1: 'Definition only', angle_2: 'Practical action', angle_3: 'News only', none: 'No fit' } },
      practical_example: { type: 'choice', instructions: 'Which concept has the clearest concrete business action?', criteria: { angle_1: 'Definition only', angle_2: 'Five question test', angle_3: 'News only', none: 'No action' } },
    } }),
});
const body = await response.json().catch(() => ({}));
if (!response.ok) throw new Error(`Jev ${provider} request failed: HTTP ${response.status} ${JSON.stringify(body).slice(0, 400)}`);
console.log(JSON.stringify({ provider, model: body.model, keys: Object.keys(body), answers: body.answers, usage: body.usage }));
