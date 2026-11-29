'use client';

import { ArrowLeft, ArrowRight, Check, CircleHelp, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  emptyIntake,
  mapperSteps,
  stepProblem,
  symptomsFor,
  type DraftIntake,
  type MapperField,
  type MapperIntake,
  type MapperStep,
  type ProblemId,
} from '@/lib/mapper-questions';
import { mapperFallback } from '@/lib/mapper-fallback';
import {
  FREE_ASSESSMENT,
  reportForLead,
  type CheckResult,
  type MapperReport,
} from '@/lib/mapper-report';

/**
 * The free assessment, as a short form with a result (rebuilt 29 Nov 2026).
 *
 * It used to be drawn as a chat: an "AK" avatar, a green "ready" light and
 * the visitor's answers as message bubbles. That promised a live agent, which
 * the rest of the site is careful not to promise, and it read as a bot. It is
 * a form, so it looks like one: progress at the top, one question at a time,
 * answers kept as small chips you can tap to change.
 *
 * Things learned walking it at 320 to 1440px:
 * - After Continue the next question started wherever the old one ended, so
 *   on a phone people landed among the last options. Each step now scrolls
 *   its question into view and moves focus to it.
 * - The starting point arrives in well under a second now (the server builds
 *   it from rules unless MAPPER_LIVE is on), so there is no "writing" or
 *   "checking" theatre, and no apology for it being rule-based.
 */

type Result = {
  report: MapperReport;
  packageTiming?: string;
  source: 'live' | 'rules';
  checks: CheckResult[];
  needsReview: boolean;
};

// Generous: with the live writer on, the server may write and check twice.
const WAIT_MS = 90_000;

function answerText(step: MapperStep, draft: DraftIntake) {
  return step.fields
    .map((field) => {
      const value = draft[field.id];
      if (field.kind === 'text') return typeof value === 'string' ? value : '';
      const picked = Array.isArray(value) ? value : value ? [value] : [];
      const labels = picked.map(
        (item) =>
          field.options(draft).find((option) => option.value === item)?.label ??
          item,
      );
      const otherValue =
        field.other && picked.includes(field.other.when)
          ? draft[field.other.id]
          : '';
      const other = typeof otherValue === 'string' ? otherValue : '';
      return labels.join(', ') + (other ? ` (${other})` : '');
    })
    .filter(Boolean)
    .join(' · ');
}

export function StandaloneMapper({
  pricingSelection,
  preset,
}: {
  pricingSelection?: { name: string; price: string };
  /** The problem ticked in advance, from the page the visitor came from. */
  preset?: { problem: ProblemId; from: string };
}) {
  const [includeSelection, setIncludeSelection] = useState(true);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<DraftIntake>(() => ({
    ...emptyIntake(),
    problem: preset?.problem ?? '',
  }));
  const [showContact, setShowContact] = useState(false);
  const [contact, setContact] = useState({
    name: '',
    email: '',
    whatsapp: '',
    company: '',
  });
  const [saveError, setSaveError] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    'idle',
  );
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const complete = step === mapperSteps.length;
  const current = mapperSteps[step];
  const blocked = current ? stepProblem(current, draft) : '';

  // Each new step brings its question into view and takes focus, so nobody
  // lands among the last step's options, and a screen reader hears the new
  // question. Not on first load: the page should open at its top.
  useEffect(() => {
    if (!moved.current) return;
    // A step brings the whole card to the top, chips included. The finished
    // starting point brings its own headline there instead: by then seven
    // chips sit above it, and the card's top would leave it off screen.
    const node = complete && result ? heading.current : root.current;
    if (node) {
      const top = node.getBoundingClientRect().top;
      // 96px clears the sticky site header.
      if (top < 80 || top > window.innerHeight * 0.6)
        window.scrollTo({
          top: window.scrollY + top - 96,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'auto'
            : 'smooth',
        });
    }
    heading.current?.focus({ preventScroll: true });
  }, [step, result, complete]);

  useEffect(() => {
    if (!complete) return;
    let cancelled = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), WAIT_MS);
    fetch('/api/recommendation', {
      signal: controller.signal,
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ intake: draft }),
    })
      .then((response) =>
        response.ok ? response.json() : Promise.reject(new Error('no report')),
      )
      .then((data) => {
        if (!cancelled) setResult(data as Result);
      })
      // The page still answers the visitor when the server cannot: the same
      // rules run here. Every step already passed stepProblem.
      .catch(() => {
        if (!cancelled)
          setResult({
            report: mapperFallback(draft as MapperIntake),
            source: 'rules',
            checks: [],
            needsReview: true,
          });
      })
      .finally(() => {
        clearTimeout(timeout);
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
    // The draft cannot change while complete (editing leaves this state
    // first), so listing it only satisfies the hook rules; it never refires.
  }, [complete, draft]);

  function set<K extends keyof DraftIntake>(key: K, value: DraftIntake[K]) {
    setDraft((currentDraft) => {
      const next = { ...currentDraft, [key]: value };
      // A new problem brings a new list of symptoms. Keep only those still on it.
      if (key === 'problem') {
        const allowed = symptomsFor(next.problem);
        next.symptoms = next.symptoms.filter((item) => allowed.includes(item));
      }
      return next;
    });
  }

  function toggle(
    field: Extract<MapperField, { kind: 'single' | 'multi' }>,
    value: string,
  ) {
    if (field.kind === 'single') {
      set(
        field.id,
        (draft[field.id] === value && field.optional ? '' : value) as never,
      );
      return;
    }
    const picked = draft[field.id] as string[];
    if (picked.includes(value))
      set(field.id, picked.filter((item) => item !== value) as never);
    else if (!field.max || picked.length < field.max)
      set(field.id, [...picked, value] as never);
  }

  function goTo(index: number) {
    moved.current = true;
    setStep(index);
    setResult(null);
    setShowContact(false);
    setStatus('idle');
    setSaveError('');
    setAcknowledged(false);
  }

  function next() {
    moved.current = true;
    // Set here rather than in the effect, so the first render of the
    // finished state already says it is working.
    if (step === mapperSteps.length - 1) setLoading(true);
    setStep(step + 1);
  }

  function restart() {
    setDraft({ ...emptyIntake(), problem: preset?.problem ?? '' });
    setContact({ name: '', email: '', whatsapp: '', company: '' });
    goTo(0);
  }

  async function save(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!result) return;
    setStatus('saving');
    setSaveError('');
    try {
      const response = await fetch('/api/opportunities', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...contact,
          intake: draft,
          answerFormat: 'diagnostic-v2',
          recommendation: result.report.headline,
          reportSummary: reportForLead(result.report),
          needsReview: result.needsReview,
          pricingPackage: includeSelection ? pricingSelection?.name : undefined,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        acknowledged?: boolean;
      };
      // Show the reason. Telling someone to try again when they have been asked
      // to wait only sends them back into the same answer.
      if (!response.ok) throw new Error(data.error || '');
      setAcknowledged(data.acknowledged === true);
      setStatus('saved');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : '');
      setStatus('error');
    }
  }

  const report = result?.report;
  const answered = mapperSteps.slice(0, step);
  const progress = complete ? 1 : step / mapperSteps.length;

  return (
    <div className="lf" ref={root} id="start">
      <div className="lf-top">
        <p className="lf-count">
          {complete ? (
            'Your starting point'
          ) : (
            <>
              Step {step + 1} of {mapperSteps.length}
              <span> · about three minutes</span>
            </>
          )}
        </p>
        {/* Decorative: "Step 2 of 7" above already says it in words. */}
        <div className="lf-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
      </div>

      {pricingSelection && includeSelection && (
        <div className="lf-selection">
          <span>
            <small>You asked about</small>
            <strong>{pricingSelection.name}</strong>
            <em>{pricingSelection.price} · indicative, subject to scope</em>
          </span>
          <button type="button" onClick={() => setIncludeSelection(false)}>
            Remove
          </button>
        </div>
      )}

      {answered.length > 0 && (
        <ul className="lf-answers" aria-label="Your answers so far">
          {answered.map((item, index) => (
            <li key={item.prompt}>
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Change your answer to: ${item.prompt} (${answerText(item, draft)})`}
              >
                <span>{answerText(item, draft) || 'Skipped'}</span>
                <Pencil size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!complete ? (
        <div className="lf-step">
          <h2 ref={heading} tabIndex={-1}>
            {current.prompt}
          </h2>
          <p className="lf-hint">{current.hint}</p>
          {preset &&
            draft.problem === preset.problem &&
            current.fields.some((field) => field.id === 'problem') && (
              <p className="lf-preset">
                Ticked for you because you came from{' '}
                <strong>{preset.from}</strong>. Change it if it is not right.
              </p>
            )}
          {current.fields.map((field) =>
            field.kind === 'text' ? (
              <label className="lf-text" key={field.id}>
                <span>
                  {field.label} <em>optional</em>
                </span>
                {field.rows ? (
                  <textarea
                    value={draft[field.id] as string}
                    onChange={(event) =>
                      set(
                        field.id,
                        event.target.value.slice(0, field.limit) as never,
                      )
                    }
                    placeholder={field.placeholder}
                    rows={field.rows}
                  />
                ) : (
                  <input
                    value={draft[field.id] as string}
                    onChange={(event) =>
                      set(
                        field.id,
                        event.target.value.slice(0, field.limit) as never,
                      )
                    }
                    placeholder={field.placeholder}
                  />
                )}
              </label>
            ) : (
              <fieldset className="lf-group" key={field.id}>
                <legend
                  className={current.fields.length > 1 ? undefined : 'sr-only'}
                >
                  {field.label}
                  {field.optional && <em> optional</em>}
                  {field.kind === 'multi' && field.max && (
                    <em> up to {field.max}</em>
                  )}
                </legend>
                <div className="lf-choices">
                  {field.options(draft).map((option) => {
                    const value = draft[field.id];
                    const checked = Array.isArray(value)
                      ? value.includes(option.value)
                      : value === option.value;
                    const full =
                      field.kind === 'multi' &&
                      !!field.max &&
                      (value as string[]).length >= field.max &&
                      !checked;
                    return (
                      <label
                        className={`lf-choice${checked ? ' is-on' : ''}${full ? ' is-full' : ''}`}
                        key={option.value}
                      >
                        <input
                          type={field.kind === 'single' ? 'radio' : 'checkbox'}
                          name={field.id}
                          checked={checked}
                          disabled={full}
                          onChange={() => toggle(field, option.value)}
                          onClick={() => {
                            // A radio cannot be unticked by the browser; an
                            // optional one should be.
                            if (
                              field.kind === 'single' &&
                              field.optional &&
                              checked
                            )
                              toggle(field, option.value);
                          }}
                        />
                        <span>{option.label}</span>
                      </label>
                    );
                  })}
                </div>
                {field.other &&
                  (Array.isArray(draft[field.id])
                    ? (draft[field.id] as string[]).includes(field.other.when)
                    : draft[field.id] === field.other.when) && (
                    <label className="lf-text">
                      <span>{field.other.label}</span>
                      <input
                        value={draft[field.other.id] as string}
                        onChange={(event) =>
                          set(
                            field.other!.id,
                            event.target.value.slice(0, 120) as never,
                          )
                        }
                        placeholder={field.other.placeholder}
                      />
                    </label>
                  )}
              </fieldset>
            ),
          )}
          {/* Sticky on a phone, so Continue is never a scroll away from the
              option just tapped. */}
          <div className="lf-actions">
            {step > 0 && (
              <button
                type="button"
                className="lf-back"
                onClick={() => goTo(step - 1)}
              >
                <ArrowLeft size={16} /> Back
              </button>
            )}
            <button
              type="button"
              className="lf-next"
              disabled={!!blocked}
              aria-describedby={blocked ? 'lf-blocked' : undefined}
              onClick={next}
            >
              {step === mapperSteps.length - 1
                ? 'See my starting point'
                : 'Continue'}{' '}
              <ArrowRight size={17} />
            </button>
            {blocked && (
              <span id="lf-blocked" className="sr-only">
                {blocked}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="lf-result" aria-busy={loading}>
          {loading || !result || !report ? (
            <output className="lf-loading">
              Putting your starting point together…
            </output>
          ) : (
            <>
              <p className="lf-eyebrow">
                <Check size={15} aria-hidden="true" /> Your starting point
              </p>
              <h2 ref={heading} tabIndex={-1}>
                {report.headline}
              </h2>
              <p className="lf-summary">{report.summary}</p>
              <p className="lf-note">
                Built from your answers. A person at Aksen reads every enquiry
                before suggesting any scope or price.
              </p>

              <section className="lf-block">
                <h3>Where it slips</h3>
                <ul className="lf-leaks">
                  {report.leaks.map((leak) => (
                    <li key={leak.where}>
                      <strong>{leak.where}</strong>
                      <span>{leak.evidence}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="lf-block lf-free">
                <h3>Free, and yours to do this week</h3>
                <ul>
                  {report.doThisWeek.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="lf-block lf-fix">
                <h3>The first fix we could build</h3>
                <strong>{report.firstFix.title}</strong>
                <p>{report.firstFix.what}</p>
                {report.firstFix.whyFirst && (
                  <p className="lf-why">
                    <b>Why first:</b> {report.firstFix.whyFirst}
                  </p>
                )}
                <p className="lf-package">
                  {report.firstFix.package === FREE_ASSESSMENT ? (
                    <>
                      Next step: the free assessment. No build is suggested yet.
                    </>
                  ) : (
                    <>
                      Closest package: <b>{report.firstFix.package}</b>
                      {result.packageTiming
                        ? `, usually ${result.packageTiming}`
                        : ''}
                      . <Link href="/pricing">See indicative prices</Link>. A
                      person quotes after the free assessment.
                    </>
                  )}
                </p>
              </section>

              <section className="lf-block">
                <h3>How it would go</h3>
                <ol className="lf-steps">
                  {report.steps.map((pilotStep) => (
                    <li key={pilotStep}>{pilotStep}</li>
                  ))}
                </ol>
              </section>

              <dl className="lf-facts">
                <div>
                  <dt>How to measure it</dt>
                  <dd>{report.measure}</dd>
                </div>
                <div>
                  <dt>Leave until later</dt>
                  <dd>{report.notYet}</dd>
                </div>
                <div>
                  <dt>You stay in control</dt>
                  <dd>{report.humanControl}</dd>
                </div>
              </dl>

              {report.questions.length > 0 && (
                <section className="lf-block">
                  <h3>What we would ask you on a call</h3>
                  <ul>
                    {report.questions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                </section>
              )}

              {result.source === 'live' && result.checks.length > 0 && (
                <div className="lf-checks">
                  <h3>Checked against your answers</h3>
                  <ul>
                    {result.checks.map((item) => (
                      <li key={item.id} data-verdict={item.verdict}>
                        {item.verdict === 'pass' ? (
                          <Check size={14} aria-label="Passed" />
                        ) : (
                          <CircleHelp
                            size={14}
                            aria-label="A person will check this"
                          />
                        )}
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {status !== 'saved' && (
            <div className="lf-send">
              {!showContact ? (
                <>
                  <p>
                    <strong>Want a person to look at this?</strong> Send it to
                    us and we reply with what we found and where we would start.
                    Free, and it commits you to nothing.
                  </p>
                  <div className="lf-send-actions">
                    <button
                      type="button"
                      className="lf-next"
                      disabled={loading || !report}
                      onClick={() => setShowContact(true)}
                    >
                      Send this to Aksen <ArrowRight size={17} />
                    </button>
                    <button type="button" className="lf-back" onClick={restart}>
                      Start again
                    </button>
                  </div>
                </>
              ) : (
                <form className="lf-form" onSubmit={save}>
                  <p>
                    <strong>Where should we reply?</strong> Your answers and
                    this starting point come with it.
                  </p>
                  <label>
                    <span>Your name</span>
                    <input
                      required
                      autoComplete="name"
                      value={contact.name}
                      onChange={(event) =>
                        setContact({ ...contact, name: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    <span>Email address</span>
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={contact.email}
                      onChange={(event) =>
                        setContact({ ...contact, email: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    <span>
                      WhatsApp number <em>optional</em>
                    </span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="For example, 0803 123 4567"
                      value={contact.whatsapp}
                      onChange={(event) =>
                        setContact({
                          ...contact,
                          whatsapp: event.target.value.slice(0, 24),
                        })
                      }
                    />
                  </label>
                  <label>
                    <span>
                      Business name <em>optional</em>
                    </span>
                    <input
                      autoComplete="organization"
                      value={contact.company}
                      onChange={(event) =>
                        setContact({ ...contact, company: event.target.value })
                      }
                    />
                  </label>
                  <button className="lf-next" disabled={status === 'saving'}>
                    {status === 'saving' ? 'Sending…' : 'Send my enquiry'}{' '}
                    <ArrowRight size={17} />
                  </button>
                  <small className="lf-privacy">
                    We use these details only to reply to this enquiry.{' '}
                    <Link href="/privacy">How we handle your information</Link>.
                  </small>
                  {status === 'error' && (
                    <p className="lf-error" role="alert">
                      {saveError ||
                        'We could not confirm your enquiry. Please try again, or message us on WhatsApp.'}
                    </p>
                  )}
                </form>
              )}
            </div>
          )}

          {status === 'saved' && (
            <output className="lf-saved">
              <Check size={20} aria-hidden="true" />
              <div>
                <strong>We have your enquiry.</strong>
                <span>
                  {acknowledged
                    ? 'A confirmation is on its way to your email. A person will read your answers and reply there. Nothing is booked yet.'
                    : 'A person will read your answers and reply by email. Nothing is booked yet.'}
                </span>
              </div>
            </output>
          )}
        </div>
      )}
    </div>
  );
}
