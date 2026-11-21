'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SkeletonRows, Spinner } from '@/components/ui/activity';
import { LeadFilterBar } from '@/components/lead-filter-bar';
import { LeadSchedule } from '@/components/lead-schedule';
import { LeadImporter } from '@/components/lead-importer';
import { ProspectOutreach } from '@/components/prospect-outreach';
import {
  EMPTY_FILTER,
  filterLeads,
  type LeadFilter,
  type StoredLead,
} from '@/lib/lead-filters';
import {
  BUSINESS_KINDS,
  DEFAULT_PLACE,
  MARKETS,
  PLACES,
  buildBrief,
  leadMarket,
  marketOfPlace,
  parseBrief,
} from '@/lib/prospect-market';
import type { Cadence } from '@/lib/automation-schedule';
import type { ProspectOutreach as OutreachDraftSet } from '@/lib/prospect-evidence';
// The stored shape is defined beside the filter rules rather than here, so a
// column the filter reads can never go missing from the type the list uses.
type Lead = StoredLead;
type RunEvent = {
  id?: string;
  run_id?: string;
  runId?: string;
  stage: 'scout' | 'enrich' | 'verify' | 'save';
  status: 'active' | 'completed' | 'failed' | 'skipped';
  message: string;
  details?: Record<string, number | string>;
  created_at?: string;
};
type Data = {
  campaign: {
    id: string;
    target: string;
    enabled: boolean;
    next_run_at: string;
    running_until: string | null;
    cadence: Cadence;
    run_hour: number;
    max_per_day: number;
    last_scheduled_at: string | null;
  } | null;
  leads: Lead[];
  runs: {
    id: string;
    status: string;
    found: number;
    note: string;
    created_at: string;
  }[];
  events: RunEvent[];
  aiConfigured: boolean;
  /** null when the workspace is uncapped, which is not the same as none left. */
  remainingRuns: number | null;
  dailyRuns: number;
  expiryDays: number;
  targetMaxLength: number;
};
type Readiness = {
  database: boolean;
  missingTables: string[];
  openrouter: boolean;
  resend: boolean;
  adminAllowlist: boolean;
  notes: string[];
};

// The four agents, as one line of steps shown while a search runs. They were a
// board of cards on screen all day for a job that takes a minute.
const STEPS = [
  { stage: 'scout', label: 'Finding businesses' },
  { stage: 'enrich', label: 'Reading their sites' },
  { stage: 'verify', label: 'Checking sources' },
  { stage: 'save', label: 'Saving' },
] as const;

const DAY = 86_400_000;

function shortDate(value?: string | null) {
  if (!value || Number.isNaN(Date.parse(value))) return '';
  return new Date(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
}

export function LeadScout() {
  const [data, setData] = useState<Data | null>(null);
  const [ready, setReady] = useState<Readiness | null>(null);
  // The brief is written from these two answers. It can still be edited by
  // hand under "Fine-tune", and that text is what the search uses.
  const [kind, setKind] = useState('');
  const [place, setPlace] = useState(DEFAULT_PLACE);
  const [target, setTarget] = useState(() => buildBrief('', DEFAULT_PLACE));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<LeadFilter>({
    ...EMPTY_FILTER,
    status: 'new',
  });
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState('');
  const [checkedAt, setCheckedAt] = useState(0);
  const [liveEvents, setLiveEvents] = useState<RunEvent[]>([]);
  const dirty = useRef(false);
  const locked = useRef(false);
  const marketChosen = useRef(false);
  const maxTarget = data?.targetMaxLength ?? 8000;
  const visible = filterLeads(data?.leads || [], filter);
  const unsaved = target.trim() !== data?.campaign?.target;
  const validTarget = target.trim().length >= 10;
  const running =
    !!data?.campaign?.running_until &&
    new Date(data.campaign.running_until).getTime() > checkedAt;
  const researchBlocked =
    (data?.campaign ? !data.campaign.enabled : false) ||
    !data?.aiConfigured ||
    data?.remainingRuns === 0 ||
    running;
  const canDiscover = !busy && !loading && validTarget && !researchBlocked;
  const latestRun = data?.runs[0];
  const searching =
    busy && ['discover', 'enrich'].some((v) => pending.startsWith(v));

  // One line under the button that says what will happen, or why it will not.
  const status = loading
    ? 'Loading your last search…'
    : !data
      ? 'Refresh the page to load your search.'
      : !data.aiConfigured
        ? 'The AI connection needs setting up before you can search.'
        : data.campaign && !data.campaign.enabled
          ? 'Searching is paused. Resume it under Search on a schedule.'
          : data.remainingRuns === 0
            ? 'Today’s searches are used up. They reset at midnight UTC.'
            : running
              ? 'A search is already running. It takes about a minute.'
              : latestRun?.status === 'failed'
                ? `Last search failed: ${latestRun.note}`
                : latestRun
                  ? `Last search ${shortDate(latestRun.created_at)}: ${latestRun.note}`
                  : 'Each search looks for up to five businesses.';

  const load = useCallback(async () => {
    const [response, health] = await Promise.all([
      fetch('/api/admin/prospects', { signal: AbortSignal.timeout(30000) }),
      fetch('/api/admin/readiness', {
        signal: AbortSignal.timeout(30000),
      }).catch(() => null),
    ]);
    const payload = (await response.json()) as Data & { error?: string };
    if (!response.ok)
      throw new Error(payload.error || 'Lead Scout unavailable.');
    setData(payload);
    setCheckedAt(Date.now());
    if (payload.campaign && !dirty.current) {
      const saved = payload.campaign.target;
      const answers = parseBrief(saved);
      setTarget(saved);
      setKind(answers.kind);
      if (answers.place) setPlace(answers.place);
      // The queue opens on the country of the last search, once. After that
      // the switch is the user's.
      const market = marketOfPlace(answers.place || saved);
      if (!marketChosen.current && market) {
        marketChosen.current = true;
        setFilter((current) => ({ ...current, market }));
      }
    }
    if (health?.ok) setReady((await health.json()) as Readiness);
  }, []);
  useEffect(() => {
    void Promise.resolve()
      .then(load)
      .catch((e) => setError(e instanceof Error ? e.message : 'Load failed.'))
      .finally(() => setLoading(false));
  }, [load]);

  function answer(next: { kind?: string; place?: string }) {
    const k = next.kind ?? kind;
    const p = next.place ?? place;
    dirty.current = true;
    setKind(k);
    setPlace(p);
    setTarget(buildBrief(k, p));
    // Searching Lagos should show the Lagos queue, not the last country.
    if (next.place) {
      const market = marketOfPlace(p);
      if (market) setFilter((current) => ({ ...current, market }));
    }
  }

  async function act(
    action: string,
    id?: string,
    extra?: Record<string, unknown>,
  ): Promise<boolean> {
    if (locked.current) return false;
    locked.current = true;
    setPending(action + (id ? ':' + id : ''));
    setBusy(true);
    setError('');
    setMessage('');
    if (action === 'discover' || action === 'enrich') setLiveEvents([]);
    try {
      const response = await fetch('/api/admin/prospects', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, target, id, ...extra }),
        signal: AbortSignal.timeout(150000),
      });
      if (
        response.headers
          .get('content-type')
          ?.includes('application/x-ndjson') &&
        response.body
      ) {
        if (!response.ok) throw new Error('The search could not start.');
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let finalNote = '';
        while (true) {
          const { done, value } = await reader.read();
          buffer += decoder.decode(value || new Uint8Array(), {
            stream: !done,
          });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line.trim()) continue;
            const event = JSON.parse(line) as RunEvent & {
              type: string;
              error?: string;
              note?: string;
            };
            if (event.type === 'progress')
              setLiveEvents((current) => [...current, event]);
            if (event.type === 'complete')
              finalNote = event.note || 'Search complete.';
            if (event.type === 'error')
              throw new Error(event.error || 'The search stopped.');
          }
          if (done) break;
        }
        setMessage(finalNote || 'Search complete.');
        // New finds land in To review, which is where the eye should go next.
        if (action === 'discover')
          setFilter((current) => ({ ...current, status: 'new' }));
        await load();
        return true;
      }
      const result = (await response.json()) as {
        error?: string;
        note?: string;
      };
      if (!response.ok)
        throw new Error(
          (result.error || 'Action failed.') +
            ' Reference: ' +
            (response.headers.get('x-request-id') || 'unavailable'),
        );
      if (action === 'configure') dirty.current = false;
      setMessage(result.note || 'Done.');
      await load().catch(() =>
        setError(
          'That worked, but the list could not refresh. Reload the page before repeating it.',
        ),
      );
      return true;
    } catch (e) {
      if (action === 'discover' || action === 'enrich')
        await load().catch(() => undefined);
      setError(
        e instanceof Error && e.name === 'TimeoutError'
          ? 'The request timed out. Reload before retrying; the search may still finish.'
          : e instanceof Error
            ? e.message
            : 'Action failed.',
      );
      return false;
    } finally {
      locked.current = false;
      setPending('');
      setLoading(false);
      setBusy(false);
    }
  }

  async function search() {
    if (locked.current || busy || loading) return;
    if (!validTarget) {
      setError('Say what kind of business to look for.');
      return;
    }
    if (unsaved || !data?.campaign) {
      const ok = await act('configure');
      if (!ok) return;
    }
    await act('discover');
  }

  const placeOptions = PLACES.some((option) => option.place === place)
    ? PLACES
    : [{ place, market: null }, ...PLACES];
  const custom = target.trim() !== buildBrief(kind, place).trim();

  return (
    <div className="scout">
      <section className="scout-find" aria-labelledby="scout-find-title">
        <h2 id="scout-find-title">Find businesses to talk to</h2>
        <div className="scout-find-row">
          <label className="scout-field scout-field-place">
            <span>Where</span>
            <select
              value={place}
              disabled={busy || loading}
              onChange={(e) => answer({ place: e.target.value })}
            >
              {placeOptions.map((option) => (
                <option key={option.place} value={option.place}>
                  {option.place === 'Nigeria' || option.place === 'Ghana'
                    ? `Anywhere in ${option.place}`
                    : option.place}
                </option>
              ))}
            </select>
          </label>
          <label className="scout-field scout-field-kind">
            <span>What kind of business</span>
            <input
              value={kind}
              maxLength={200}
              disabled={busy || loading}
              placeholder="e.g. Furniture and interior makers"
              onChange={(e) => answer({ kind: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canDiscover) void search();
              }}
            />
          </label>
          <button
            type="button"
            className="scout-primary"
            disabled={!canDiscover}
            aria-describedby="scout-search-status"
            onClick={() => void search()}
          >
            {pending === 'discover' ? 'Searching…' : 'Find 5 businesses'}
          </button>
        </div>
        <div className="scout-kinds" aria-label="Suggestions">
          {BUSINESS_KINDS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={kind === option}
              disabled={busy || loading}
              onClick={() => answer({ kind: option })}
            >
              {option}
            </button>
          ))}
        </div>

        {searching ? (
          <ol className="scout-steps" aria-live="polite">
            {STEPS.map((step) => {
              const event = [...liveEvents]
                .reverse()
                .find((item) => item.stage === step.stage);
              return (
                <li
                  key={step.stage}
                  className={event ? `is-${event.status}` : ''}
                >
                  {event?.status === 'active' && <Spinner size={13} />}
                  {step.label}
                </li>
              );
            })}
          </ol>
        ) : (
          <p
            id="scout-search-status"
            className={
              'scout-search-status' +
              (latestRun?.status === 'failed' && !running ? ' is-failed' : '')
            }
          >
            {status}
          </p>
        )}
        {message && <output aria-live="polite">{message}</output>}
        {error && <p role="alert">{error}</p>}

        <details className="scout-brief">
          <summary>
            Fine-tune what the search is told
            {custom && <span> · edited by hand</span>}
          </summary>
          <textarea
            className="scout-target"
            aria-label="Search brief"
            value={target}
            maxLength={maxTarget}
            spellCheck={false}
            disabled={busy || loading}
            rows={12}
            onChange={(e) => {
              dirty.current = true;
              setTarget(e.target.value);
            }}
          />
          <p className="scout-small">
            Changing the place or the kind of business rewrites this. Agents
            only read public business pages and never contact anyone.
          </p>
        </details>
      </section>

      <section className="scout-queue" aria-labelledby="scout-queue-title">
        <h2 id="scout-queue-title">Review</h2>
        <p className="scout-small">
          Found from public pages. That is not proof they want to buy, and a
          public email is not permission to market to them.
          {data
            ? ` Anything left in To review for ${data.expiryDays} days is set aside; you can bring it back.`
            : ''}
        </p>
        <LeadFilterBar
          leads={data?.leads || []}
          filter={filter}
          onChange={setFilter}
          shown={visible.length}
        />
        {!data && !error && (
          <SkeletonRows rows={4} label="Loading saved leads" />
        )}
        {data && !visible.length && (
          <p className="scout-empty">
            {filter.status === 'new'
              ? `Nothing to review${filter.market !== 'all' ? ` in ${MARKETS[filter.market]}` : ''}. Run a search above.`
              : 'No leads here. Try another status or country.'}
          </p>
        )}
        <div className="scout-leads">
          {visible.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              busy={busy}
              pending={pending}
              researchBlocked={researchBlocked}
              expiryDays={data?.expiryDays ?? 14}
              now={checkedAt}
              act={act}
              reload={() => void load()}
            />
          ))}
        </div>
      </section>

      <details className="scout-more">
        <summary>Add businesses from a list</summary>
        <LeadImporter
          onImportComplete={async () => {
            await load();
            setFilter((current) => ({
              ...current,
              status: 'new',
              market: 'all',
            }));
          }}
        />
      </details>

      <details className="scout-more">
        <summary>Search on a schedule</summary>
        <LeadSchedule
          campaign={data?.campaign ?? null}
          busy={busy}
          pending={pending}
          onSave={(schedule) => void act('schedule', undefined, schedule)}
        />
        {data?.campaign && (
          <button
            type="button"
            disabled={busy}
            onClick={() => act(data.campaign?.enabled ? 'pause' : 'resume')}
          >
            {data.campaign.enabled ? 'Pause all searching' : 'Resume searching'}
          </button>
        )}
        <h3>Recent searches</h3>
        <ul className="scout-runs">
          {data?.runs.length === 0 && <li>No searches have run yet.</li>}
          {data?.runs.slice(0, 8).map((run) => (
            <li key={run.id} className={`is-${run.status}`}>
              <b>{new Date(run.created_at).toLocaleString()}</b>
              <span>{run.note || 'Still running, or stopped part way.'}</span>
            </li>
          ))}
        </ul>
        <p className="scout-small">
          {data && data.remainingRuns !== null
            ? `${data.remainingRuns} of ${data.dailyRuns} searches left today. `
            : ''}
          {ready &&
            (ready.database && !ready.missingTables.length
              ? 'Database connected. '
              : 'The database needs attention. ')}
          <Link href="/admin/agents">AI usage</Link> ·{' '}
          <Link href="/admin/audit">Activity log</Link>
        </p>
      </details>
    </div>
  );
}

function LeadCard({
  lead,
  busy,
  pending,
  researchBlocked,
  expiryDays,
  now,
  act,
  reload,
}: {
  lead: Lead;
  busy: boolean;
  pending: string;
  researchBlocked: boolean;
  expiryDays: number;
  /** When the list was loaded, so the countdown is the same on every render. */
  now: number;
  act: (action: string, id?: string) => Promise<boolean>;
  reload: () => void;
}) {
  const market = leadMarket(lead);
  const contacts = Array.isArray(lead.data.contacts) ? lead.data.contacts : [];
  const sources = Array.isArray(lead.data.sources) ? lead.data.sources : [];
  const found = shortDate(lead.created_at);
  // Counted from the last change, the same clock the server expires on.
  const daysLeft =
    lead.status === 'new' && lead.updated_at
      ? Math.max(
          0,
          Math.ceil(
            (Date.parse(lead.updated_at) + expiryDays * DAY - now) / DAY,
          ),
        )
      : null;
  const when =
    lead.status === 'dismissed'
      ? lead.data.expiredAt
        ? `Set aside ${shortDate(lead.data.expiredAt)}: not reviewed within ${expiryDays} days`
        : 'Marked not a fit'
      : [
          found && `Found ${found}`,
          daysLeft !== null &&
            (daysLeft <= 1
              ? 'Set aside tomorrow if not reviewed'
              : `${daysLeft} days left to review`),
        ]
          .filter(Boolean)
          .join(' · ');

  return (
    <article className="scout-lead" data-status={lead.status}>
      <div className="scout-lead-head">
        <h3>{lead.company}</h3>
        {market && <span className="scout-lead-market">{MARKETS[market]}</span>}
      </div>
      <a
        className="scout-lead-site"
        href={lead.website}
        target="_blank"
        rel="noreferrer"
      >
        {lead.domain} ↗
      </a>
      {lead.data.description && <p>{lead.data.description}</p>}
      {lead.data.opportunity && (
        <p className="scout-lead-fit">
          <b>Possible fit (a guess to check):</b> {lead.data.opportunity}
        </p>
      )}
      {contacts.length ? (
        <ul className="scout-lead-contacts">
          {contacts.map((c, i) => {
            const href = contactHref(c.kind, c.value);
            return (
              <li key={i}>
                <span>{c.kind}</span>{' '}
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer">
                    {c.value}
                  </a>
                ) : (
                  c.value
                )}{' '}
                <a href={c.source} target="_blank" rel="noreferrer">
                  source
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="scout-small">No public contact found on their pages.</p>
      )}
      {lead.data.people?.length ? (
        <ul className="scout-lead-contacts">
          {lead.data.people.map((p, i) => (
            <li key={i}>
              <span>ask for</span> {p.name}
              {p.role ? `, ${p.role}` : ''}
              {p.confirmed ? '' : ' (unconfirmed, check first)'}{' '}
              {p.source && (
                <a href={p.source} target="_blank" rel="noreferrer">
                  source
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {lead.data.outreach?.opener && (
        <OutreachDrafts drafts={lead.data.outreach} />
      )}
      {sources.length > 0 && (
        <details className="scout-lead-sources">
          <summary>Sources ({sources.length})</summary>
          {sources.map((s, i) => (
            <div key={i}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title || s.url} ↗
              </a>
              <p className="scout-excerpt">
                {s.content || 'No excerpt returned. Open the source to check.'}
              </p>
            </div>
          ))}
        </details>
      )}
      {/* A div, not <footer>: globals.css styles every footer as the site's
          dark page footer. */}
      <div className="scout-lead-foot">
        <span className="scout-small">{when}</span>
        <div className="scout-lead-actions">
          {lead.status === 'new' && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => void act('dismiss', lead.id)}
              >
                Not a fit
              </button>
              <button
                type="button"
                className="scout-primary"
                disabled={busy}
                onClick={() => void act('shortlist', lead.id)}
              >
                Shortlist
              </button>
            </>
          )}
          {lead.status === 'shortlisted' && (
            <>
              <button
                type="button"
                disabled={busy || researchBlocked}
                title="Search their public pages again for newer details"
                onClick={() => void act('enrich', lead.id)}
              >
                {pending === 'enrich:' + lead.id ? 'Checking…' : 'Check again'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void act('dismiss', lead.id)}
              >
                Not a fit
              </button>
              <button
                type="button"
                className="scout-primary"
                disabled={busy}
                onClick={() => void act('promote', lead.id)}
              >
                Move to Enquiries
              </button>
            </>
          )}
          {lead.status === 'dismissed' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void act('restore', lead.id)}
            >
              Bring back
            </button>
          )}
          {lead.opportunity_id && (
            <Link
              href={'/admin/pipeline?q=' + encodeURIComponent(lead.company)}
            >
              Open in Enquiries →
            </Link>
          )}
        </div>
      </div>
      {['shortlisted', 'promoted'].includes(lead.status) && (
        <ProspectOutreach leadId={lead.id} onEnquiryChange={reload} />
      )}
    </article>
  );
}

/**
 * A profile or chat link for the kinds a person opens on their phone. Only
 * values that already look like a handle or a number become links, so a typo
 * in a list shows as text rather than opening someone else's page.
 */
function contactHref(kind: string, value: string): string | null {
  const v = value.trim();
  if (kind === 'instagram') {
    const handle = v.replace(/^@/, '');
    return /^[a-z0-9._]{1,30}$/i.test(handle)
      ? `https://www.instagram.com/${handle}/`
      : null;
  }
  if (kind === 'whatsapp') {
    const digits = v.replace(/[^\d]/g, '');
    return digits.length >= 10 ? `https://wa.me/${digits}` : null;
  }
  if (kind === 'email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
    return `mailto:${v}`;
  return null;
}

/**
 * The messages drafted for this lead, to copy and send by hand. There is no
 * send button on purpose: DMs leave from the founder's own account.
 */
function OutreachDrafts({ drafts }: { drafts: OutreachDraftSet }) {
  const [copied, setCopied] = useState('');
  const steps = [
    ['First message', drafts.opener],
    ['Follow-up, day 3', drafts.followUp],
    ['Last message, day 14', drafts.close],
  ].filter(([, body]) => body);
  async function copy(label: string, body: string) {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(label);
    } catch {
      setCopied('');
    }
  }
  return (
    <details className="scout-lead-sources">
      <summary>
        Drafted messages{drafts.channel ? ` (${drafts.channel})` : ''}
        {drafts.hold ? ' · on hold' : ''}
      </summary>
      {drafts.hold && (
        <p className="scout-lead-fit">
          <b>Hold:</b> {drafts.hold}
        </p>
      )}
      {steps.map(([label, body]) => (
        <div key={label} className="scout-draft">
          <div className="scout-draft-head">
            <b>{label}</b>
            <button type="button" onClick={() => void copy(label, body)}>
              {copied === label ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="scout-draft-body">{body}</p>
        </div>
      ))}
    </details>
  );
}
