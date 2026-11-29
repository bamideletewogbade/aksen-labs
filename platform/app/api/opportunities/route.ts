import { withRequestLog } from '@/lib/request-log';
import { resolvePricingSelection } from '@/lib/pricing';
import { formatPrice } from '@/lib/currency';
import { NextResponse } from 'next/server';
import { getDb } from '@/db';
import { workflowSuggestion } from '@/lib/workflow-suggestion';
import { boundedJson } from '@/lib/bounded-json';
import { currentHour, reserve, visitorKey } from '@/lib/rate-limit';
import { captureLead, intakeKey } from '@/lib/lead-intake';
import {
  intakeSummary,
  parseIntake,
  parseMapperAnswers,
  problemById,
} from '@/lib/mapper-questions';

// One person sending a genuine enquiry needs one or two attempts. The shared
// ceiling keeps a distributed flood from filling the pipeline the founder reads.
export const enquiryVisitorLimit = 5;
export const enquiryHourlyCeiling = 200;

function validEmail(value: unknown) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
}

/**
 * An optional WhatsApp number from the free assessment (29 Nov 2026). Most
 * owners in Lagos answer WhatsApp before email, so a reply there is often the
 * faster one. Kept as typed apart from spacing: "0803…" and "+234 803…" are
 * both normal, and guessing a country code would be worse than leaving it.
 * undefined when absent, null when present but not a phone number.
 */
function parseWhatsapp(value: unknown): string | null | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const typed = value.trim().replace(/\s+/g, ' ').slice(0, 24);
  const digits = typed.replace(/\D/g, '');
  if (
    !/^\+?[\d\s().-]+$/.test(typed) ||
    digits.length < 7 ||
    digits.length > 15
  )
    return null;
  return typed;
}

/** Reserved before anything is stored, so a flood cannot fill the pipeline. */
async function overLimit(request: Request) {
  const db = getDb();
  const hour = currentHour();
  if (
    !(await reserve(
      db,
      `enquiry-visitor-${await visitorKey(request)}-${hour}`,
      enquiryVisitorLimit,
    ))
  )
    return NextResponse.json(
      {
        error:
          'We already have your recent enquiries. We will reply to those rather than lose them among repeats.',
      },
      { status: 429 },
    );
  if (!(await reserve(db, `enquiry-${hour}`, enquiryHourlyCeiling)))
    return NextResponse.json(
      {
        error:
          'We cannot accept enquiries this moment. Please try shortly, or message us on WhatsApp.',
      },
      { status: 429 },
    );
  return null;
}

/**
 * The seven-step mapper. The answers are parsed again here rather than
 * trusted from the page, and what the visitor was shown travels as text: the
 * founder needs to read what the visitor read, not a regenerated version.
 */
async function diagnosticEnquiry(
  request: Request,
  input: Record<string, unknown>,
  pricingPrefix: string,
  pricingSelection: ReturnType<typeof resolvePricingSelection>,
) {
  const parsed = parseIntake(input.intake);
  if (parsed.error !== undefined)
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { intake } = parsed;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name)
    return NextResponse.json(
      { error: 'Your name is required.' },
      { status: 400 },
    );
  const email = validEmail(input.email);
  if (!email)
    return NextResponse.json(
      { error: 'Enter a valid email address.' },
      { status: 400 },
    );
  const whatsapp = parseWhatsapp(input.whatsapp);
  if (whatsapp === null)
    return NextResponse.json(
      {
        error:
          'That WhatsApp number does not look right. Check it, or leave it empty.',
      },
      { status: 400 },
    );
  const limited = await overLimit(request);
  if (limited) return limited;

  const shown =
    typeof input.recommendation === 'string'
      ? input.recommendation.trim().slice(0, 160)
      : '';
  const shownDetail =
    typeof input.reportSummary === 'string'
      ? input.reportSummary.replace(/\s+/g, ' ').trim().slice(0, 600)
      : '';
  const review =
    input.needsReview === true
      ? ' Checker flagged: a person should read the report before replying.'
      : '';
  const problem = problemById(intake.problem).label;
  const reachOn = whatsapp ? ` Prefers WhatsApp too: ${whatsapp}.` : '';
  const summary = `${pricingPrefix}${intakeSummary(intake)}. ${shownDetail}${review}${reachOn}`;
  const captured = await captureLead({
    source: pricingSelection ? 'website_pricing' : 'website_mapper',
    name,
    email,
    company: typeof input.company === 'string' ? input.company : '',
    work: problem,
    channel: intake.channels.join('; '),
    desiredOutcome: intake.symptoms.join('; '),
    recommendation: shown || problem,
    summary,
    intakeKey: await intakeKey('enquiry', email, summary),
    detail: {
      answerFormat: 'diagnostic-v2',
      problem: intake.problem,
      needsReview: input.needsReview === true,
      ...(whatsapp ? { whatsapp } : {}),
      ...(pricingSelection ? { pricingPackage: pricingSelection.name } : {}),
    },
  });
  return NextResponse.json(
    {
      id: captured.id,
      status: 'new',
      recommendation: shown || problem,
      acknowledged: captured.acknowledged,
    },
    { status: 201 },
  );
}

async function POSTHandler(request: Request) {
  let input: Record<string, unknown>;
  try {
    input = await boundedJson(request, 8000);
  } catch (error) {
    const tooLarge =
      error instanceof Error && error.message === 'Request too large.';
    return NextResponse.json(
      {
        error: tooLarge
          ? 'That enquiry is too long. Please shorten it and try again.'
          : 'A valid JSON body is required.',
      },
      { status: tooLarge ? 413 : 400 },
    );
  }

  const pricingSelection = resolvePricingSelection(input.pricingPackage);
  const pricingPrefix = pricingSelection
    ? // Recorded in cedis regardless of what the visitor was reading. The
      // lead is a business record, and a figure in it has to mean one thing
      // when it is read back in six months.
      `Pricing enquiry: ${pricingSelection.name} (${formatPrice(pricingSelection.price, 'GHS')}, indicative). `
    : '';
  if (input.answerFormat === 'diagnostic-v2')
    return diagnosticEnquiry(request, input, pricingPrefix, pricingSelection);
  const answers = parseMapperAnswers(input.answers);
  if (!answers) {
    return NextResponse.json(
      { error: 'Choose at least one answer in each of the three steps.' },
      { status: 400 },
    );
  }
  // Preserve older cached single-answer pages while storing multi-select
  // answers as readable text in the existing lead columns.
  const [first, second, third] = answers.map((answer) => answer.join('; '));
  const updatedFormat = input.answerFormat === 'goal-market-setup';
  const work = first;
  const channel = updatedFormat ? third : second;
  const desiredOutcome = updatedFormat ? first : third;
  const required = [input.name, input.email, first, second, third];
  if (
    required.some(
      (value) => typeof value !== 'string' || value.trim().length === 0,
    )
  ) {
    return NextResponse.json(
      {
        error: 'Name, email and an answer in each step are required.',
      },
      { status: 400 },
    );
  }

  const email = validEmail(input.email);
  if (!email) {
    return NextResponse.json(
      { error: 'Enter a valid email address.' },
      { status: 400 },
    );
  }

  const limited = await overLimit(request);
  if (limited) return limited;

  // Store the suggestion the visitor actually saw; fall back when the model was unreachable.
  const shown =
    typeof input.recommendation === 'string'
      ? input.recommendation.trim().slice(0, 160)
      : '';
  const recommendation = shown || workflowSuggestion(String(work));
  const otherMarket =
    answers[1].includes('Another African country') &&
    typeof input.otherMarket === 'string'
      ? input.otherMarket.trim().slice(0, 120)
      : '';
  const otherTools =
    answers[2].includes('Something else') &&
    typeof input.otherTools === 'string'
      ? input.otherTools.trim().slice(0, 120)
      : '';
  const example =
    typeof input.example === 'string' ? input.example.trim().slice(0, 600) : '';
  if (answers[1].includes('Another African country') && !otherMarket)
    return NextResponse.json(
      { error: 'Name the other market you selected.' },
      { status: 400 },
    );
  if (answers[2].includes('Something else') && !otherTools)
    return NextResponse.json(
      { error: 'Name the other tool or channel you selected.' },
      { status: 400 },
    );
  const summary =
    pricingPrefix +
    (updatedFormat
      ? `Goals: ${first}. Markets: ${second}${otherMarket ? ` (${otherMarket})` : ''}. Current tools: ${third}${otherTools ? ` (${otherTools})` : ''}.${example ? ` Example: ${example}` : ''}`
      : `${String(work)} via ${String(channel)} with a desired outcome of ${String(desiredOutcome)}.`);

  // Capture, audit and the two messages all live in one place now, so the
  // enquiry form, the free tools and anything added later cannot drift into
  // three slightly different ideas of what capturing a lead means.
  const captured = await captureLead({
    source: pricingSelection ? 'website_pricing' : 'website_mapper',
    name: String(input.name),
    email,
    company: typeof input.company === 'string' ? input.company : '',
    work: String(work),
    channel: String(channel),
    desiredOutcome: String(desiredOutcome),
    recommendation,
    summary,
    intakeKey: await intakeKey('enquiry', email, summary),
    detail: pricingSelection
      ? { pricingPackage: pricingSelection.name }
      : undefined,
  });

  return NextResponse.json(
    {
      id: captured.id,
      status: 'new',
      recommendation,
      acknowledged: captured.acknowledged,
    },
    { status: 201 },
  );
}

export const POST = withRequestLog('/api/opportunities', POSTHandler);
