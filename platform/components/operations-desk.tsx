'use client';

import Link from 'next/link';
import { cleanAiText } from '@/lib/ai-text';
import { ResponseText } from '@/components/response-text';
import { useEffect, useMemo, useState } from 'react';
import { PendingButton } from '@/components/ui/activity';
import { operationTasks } from '@/lib/operations-catalog';
import { agencyTemplates, templateText } from '@/lib/agency-templates';
import {
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Search,
  Sparkles,
  Zap,
  RefreshCw,
  Columns2,
} from 'lucide-react';

type RecordOption = { id: string; name: string; company?: string };
type SavedDraft = {
  id: string;
  agent_name: string;
  trace: { content?: string; sourceLabel?: string };
};

const STAGES = ['Discover', 'Agree', 'Deliver', 'Launch', 'Retain'] as const;

export function OperationsDesk({
  mode = 'operations',
  initialLead = '',
  initialTask = '',
}: {
  // Demos moved to components/demo-stage.tsx: a conversation, not a document.
  mode?: 'operations' | 'templates';
  initialLead?: string;
  initialTask?: string;
}) {
  const [data, setData] = useState<{
    leads: RecordOption[];
    projects: RecordOption[];
    businesses: RecordOption[];
    drafts: SavedDraft[];
    aiConfigured: boolean;
  } | null>(null);

  const [sourceType, setSourceType] = useState('lead');
  const [sourceId, setSourceId] = useState(initialLead);
  const [task, setTask] = useState<string>(
    initialTask && operationTasks.some((t) => t.id === initialTask)
      ? initialTask
      : operationTasks[0].id,
  );
  const [templateId, setTemplateId] = useState(agencyTemplates[0].id);
  const [templateSearch, setTemplateSearch] = useState('');

  // Quick fill variables for templates
  const [clientVar, setClientVar] = useState('');
  const [projectVar, setProjectVar] = useState('');
  const [ownerVar, setOwnerVar] = useState('');
  const [dateVar, setDateVar] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [feeVar, setFeeVar] = useState('');

  // Templates open on the editor alone: split panes left each side too
  // narrow to read beside the catalog.
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>(
    mode === 'templates' ? 'edit' : 'split',
  );
  const [copied, setCopied] = useState(false);

  const [aiDraft, setAiDraft] = useState(mode !== 'templates');
  const [content, setContent] = useState(
    mode === 'templates' ? templateText(agencyTemplates[0].id) : '',
  );
  const [title, setTitle] = useState(
    mode === 'templates' ? agencyTemplates[0].name : '',
  );
  const [businessId, setBusinessId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Grouped by stage so the list reads in delivery order without filter chips.
  const templateGroups = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    const matches = agencyTemplates.filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.stage.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q),
    );
    return STAGES.map((stage) => ({
      stage,
      items: matches.filter((t) => t.stage === stage),
    })).filter((g) => g.items.length > 0);
  }, [templateSearch]);

  const remainingPlaceholders = useMemo(() => {
    const matches = content.match(/\[([^\]]+)\]/g) || [];
    return Array.from(new Set(matches));
  }, [content]);

  async function load() {
    try {
      const res = await fetch('/api/admin/operations');
      const body = (await res.json()) as {
        error?: string;
        content: string;
        sourceLabel: string;
        handoff: boolean;
        leads: RecordOption[];
        projects: RecordOption[];
        businesses: RecordOption[];
        drafts: SavedDraft[];
        aiConfigured: boolean;
      };
      if (!res.ok) throw Error(body.error || 'Request failed.');
      setData(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load records.');
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/operations', { signal: controller.signal })
      .then(async (res) => {
        const body = (await res.json()) as NonNullable<typeof data> & {
          error?: string;
        };
        if (!res.ok) throw Error(body.error || 'Records unavailable.');
        setData(body);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            'Records unavailable. Check access and database connection.',
          );
      });
    return () => controller.abort();
  }, []);

  async function generate() {
    setBusy(true);
    setError('');
    setNotice('');
    setContent('');
    try {
      const res = await fetch('/api/admin/operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, sourceType, sourceId }),
      });
      const body = (await res.json()) as {
        error?: string;
        content: string;
        sourceLabel: string;
        handoff: boolean;
        leads: RecordOption[];
        projects: RecordOption[];
        businesses: RecordOption[];
        drafts: SavedDraft[];
        aiConfigured: boolean;
      };
      if (!res.ok) throw Error(body.error || 'Request failed.');
      setContent(body.content);
      setAiDraft(true);
      setTitle(
        `${operationTasks.find((t) => t.id === task)!.name} — ${body.sourceLabel}`,
      );
      setNotice('Draft saved to AI activity. Review before using.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Draft failed.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'saveDocument',
          businessId,
          title,
          content,
          kind:
            mode === 'templates'
              ? agencyTemplates.find((t) => t.id === templateId)?.kind || 'note'
              : 'note',
          evidenceStatus: aiDraft ? 'ai_draft' : 'internal',
        }),
      });
      const body = (await res.json()) as {
        error?: string;
        content: string;
        sourceLabel: string;
        handoff: boolean;
        leads: RecordOption[];
        projects: RecordOption[];
        businesses: RecordOption[];
        drafts: SavedDraft[];
        aiConfigured: boolean;
      };
      if (!res.ok) throw Error(body.error || 'Request failed.');
      setNotice('Saved in the selected client workspace.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  }

  function download() {
    const url = URL.createObjectURL(
      new Blob([content], { type: 'text/markdown;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/[^a-z0-9]+/gi, '-').slice(0, 80) || 'aksen-draft'}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function copyMarkdown() {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setNotice('Failed to copy to clipboard automatically.');
    }
  }

  function applyQuickFill() {
    if (!content) return;
    let updated = content;
    if (clientVar.trim()) {
      updated = updated.replace(/\[client(\s*\/[^\]]+)?\]/gi, clientVar.trim());
      updated = updated.replace(
        /\[legal entity to confirm\]/gi,
        clientVar.trim(),
      );
    }
    if (projectVar.trim()) {
      updated = updated.replace(/\[project\]/gi, projectVar.trim());
    }
    if (ownerVar.trim()) {
      updated = updated.replace(/\[name\]/gi, ownerVar.trim());
      updated = updated.replace(/\[owner\]/gi, ownerVar.trim());
    }
    if (dateVar.trim()) {
      updated = updated.replace(/\[date\]/gi, dateVar.trim());
    }
    if (feeVar.trim()) {
      updated = updated.replace(/\[agreed amount\]/gi, feeVar.trim());
      updated = updated.replace(/\[fee\]/gi, feeVar.trim());
      updated = updated.replace(/\[estimate in GHS\]/gi, feeVar.trim());
    }
    setContent(updated);
    setNotice('Variables replaced in document draft.');
  }

  function resetToMaster() {
    setContent(templateText(templateId));
    setTitle(agencyTemplates.find((t) => t.id === templateId)?.name || '');
    setNotice('Restored original master template.');
  }

  function selectTemplate(id: string) {
    setTemplateId(id);
    setAiDraft(false);
    setContent(templateText(id));
    setTitle(agencyTemplates.find((t) => t.id === id)?.name || '');
    setNotice('');
  }

  // Render for Document Templates Mode
  if (mode === 'templates') {
    return (
      <div className="template-desk-layout">
        <nav className="template-catalog" aria-label="Templates">
          <div className="template-search-wrap">
            <Search size={15} className="template-search-icon" />
            <input
              type="search"
              className="template-search"
              placeholder="Search templates"
              value={templateSearch}
              onChange={(e) => setTemplateSearch(e.target.value)}
            />
          </div>

          <div className="template-list">
            {templateGroups.map((group) => (
              <div key={group.stage} className="template-group">
                <small className="template-group-label">{group.stage}</small>
                {group.items.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    aria-current={t.id === templateId ? 'true' : undefined}
                    className={`template-row ${t.id === templateId ? 'selected' : ''}`}
                    onClick={() => selectTemplate(t.id)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            ))}
            {templateGroups.length === 0 && (
              <p className="ops-status">
                No templates match &ldquo;{templateSearch}&rdquo;.
              </p>
            )}
          </div>
        </nav>

        <section className="template-workspace">
          {error && (
            <p role="alert" className="ops-error">
              {error}
            </p>
          )}
          {notice && <output className="ops-status">{notice}</output>}

          <div className="template-workspace-header">
            <div className="template-active-meta">
              {/* The heading is the saved title, so there is one name to edit. */}
              <input
                className="template-title-input"
                aria-label="Document title"
                value={title}
                maxLength={200}
                onChange={(e) => setTitle(e.target.value)}
              />
              <p
                className={`template-bracket-count ${remainingPlaceholders.length === 0 ? 'done' : ''}`}
              >
                {remainingPlaceholders.length === 0 ? (
                  <>
                    <Check size={13} /> Every bracket filled
                  </>
                ) : (
                  `${remainingPlaceholders.length} ${remainingPlaceholders.length === 1 ? 'bracket' : 'brackets'} left to fill`
                )}
              </p>
            </div>

            <div className="template-view-switcher">
              <button
                type="button"
                className={viewMode !== 'preview' ? 'active' : ''}
                onClick={() => setViewMode('edit')}
              >
                <FileText size={14} /> Edit
              </button>
              <button
                type="button"
                className={viewMode === 'preview' ? 'active' : ''}
                onClick={() => setViewMode('preview')}
              >
                <Eye size={14} /> Preview
              </button>
            </div>
          </div>

          <details className="template-fill-panel">
            <summary className="template-fill-summary">
              <Zap size={14} /> Fill in client details
              <small>
                Replaces [client], [project], [owner], [date], [fee]
              </small>
            </summary>
            <div className="template-var-grid">
              <label>
                Client / Company
                <input
                  value={clientVar}
                  placeholder="e.g. Cedar Home Ltd"
                  onChange={(e) => setClientVar(e.target.value)}
                />
              </label>
              <label>
                Project name
                <input
                  value={projectVar}
                  placeholder="e.g. WhatsApp Inbound Capture"
                  onChange={(e) => setProjectVar(e.target.value)}
                />
              </label>
              <label>
                Owner / Contact
                <input
                  value={ownerVar}
                  placeholder="e.g. Kofi Mensah"
                  onChange={(e) => setOwnerVar(e.target.value)}
                />
              </label>
              <label>
                Date
                <input
                  type="date"
                  value={dateVar}
                  onChange={(e) => setDateVar(e.target.value)}
                />
              </label>
              <label>
                Budget / Retainer
                <input
                  value={feeVar}
                  placeholder="The agreed fee, as written in the scope"
                  onChange={(e) => setFeeVar(e.target.value)}
                />
              </label>
            </div>
            <div className="template-var-actions">
              <button
                type="button"
                className="btn-apply-var"
                onClick={applyQuickFill}
              >
                <Sparkles size={14} /> Fill in
              </button>
            </div>
          </details>

          <div className={`template-editor-container mode-${viewMode}`}>
            {viewMode !== 'preview' ? (
              <div className="template-editor-pane">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={20}
                  maxLength={80000}
                  className="template-textarea"
                  aria-label="Document text"
                />
              </div>
            ) : (
              <div className="template-preview-pane">
                <div className="preview-scroll">
                  <ResponseText text={content || '_No template content._'} />
                </div>
              </div>
            )}
          </div>

          <div className="template-action-bar">
            <div className="template-left-actions">
              <button
                type="button"
                className="btn-quiet"
                onClick={() => void copyMarkdown()}
                disabled={!content}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                className="btn-quiet"
                onClick={download}
                disabled={!content}
              >
                <Download size={14} /> Download
              </button>
              <button
                type="button"
                className="btn-quiet"
                onClick={resetToMaster}
              >
                <RefreshCw size={14} /> Start over
              </button>
            </div>

            <div className="template-right-actions">
              <select
                aria-label="Client workspace"
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
                className="template-workspace-select"
              >
                <option value="">Choose a client</option>
                {data?.businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn-save-workspace"
                disabled={
                  busy || !content.trim() || !title.trim() || !businessId
                }
                onClick={() => void save()}
              >
                Save to client
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Render for Operations Mode
  return (
    <div className="ops-layout">
      <section className="admin-panel ops-controls">
        <>
          <label>
            AI task
            <select
              value={task}
              disabled={busy}
              onChange={(e) => setTask(e.target.value)}
            >
              {operationTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Source type
            <select
              value={sourceType}
              disabled={busy}
              onChange={(e) => {
                setSourceType(e.target.value);
                setSourceId('');
              }}
            >
              <option value="lead">Enquiry</option>
              <option value="project">My project</option>
            </select>
          </label>
          <label>
            Record
            <select
              value={sourceId}
              disabled={busy}
              onChange={(e) => setSourceId(e.target.value)}
            >
              <option value="">Choose a record</option>
              {(sourceType === 'lead' ? data?.leads : data?.projects)?.map(
                (item) => (
                  <option value={item.id} key={item.id}>
                    {item.company || item.name}
                  </option>
                ),
              )}
            </select>
          </label>
          <p>
            The assistant uses this record only. For proposals grounded in
            multiple documents, use the source-selection assistant in Clients
            &amp; billing.
          </p>
          <PendingButton
            pending={busy}
            pendingLabel="Preparing draft"
            disabled={!sourceId || !data?.aiConfigured}
            onClick={() => void generate()}
          >
            Prepare AI draft
          </PendingButton>
        </>
        {data && !data.aiConfigured && (
          <p role="alert">
            AI needs AI_GATEWAY_API_KEY or OPENROUTER_API_KEY in the server
            environment.
          </p>
        )}
        {!data && <button onClick={() => void load()}>Reload records</button>}
        <details>
          <summary>Recent AI drafts</summary>
          {data?.drafts.length ? (
            data.drafts.map((d) => (
              <button
                className="ops-history"
                key={d.id}
                onClick={() => {
                  setContent(cleanAiText(d.trace.content || ''));
                  setAiDraft(true);
                  setTitle(
                    `${d.agent_name} — ${d.trace.sourceLabel || 'Draft'}`,
                  );
                  setNotice('Loaded a saved AI draft.');
                }}
              >
                {d.agent_name} / {d.trace.sourceLabel}
              </button>
            ))
          ) : (
            <p>No saved operations drafts yet.</p>
          )}
        </details>
      </section>
      <section className="admin-panel ops-editor">
        {error && (
          <p role="alert" className="ops-error">
            {error}
          </p>
        )}
        {notice && <output className="ops-status">{notice}</output>}

        <div className="ops-view-header">
          <label style={{ flex: 1 }}>
            Document title
            <input
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <div className="template-view-switcher">
            <button
              type="button"
              className={viewMode === 'edit' ? 'active' : ''}
              onClick={() => setViewMode('edit')}
              title="Edit draft"
            >
              <FileText size={14} /> Edit
            </button>
            <button
              type="button"
              className={viewMode === 'split' ? 'active' : ''}
              onClick={() => setViewMode('split')}
              title="Split view"
            >
              <Columns2 size={14} /> Split
            </button>
            <button
              type="button"
              className={viewMode === 'preview' ? 'active' : ''}
              onClick={() => setViewMode('preview')}
              title="Reading preview"
            >
              <Eye size={14} /> Preview
            </button>
          </div>
        </div>

        <div className={`template-editor-container mode-${viewMode}`}>
          {(viewMode === 'split' || viewMode === 'edit') && (
            <div className="template-editor-pane">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={20}
                maxLength={80000}
                placeholder="Your draft will appear here."
              />
            </div>
          )}
          {(viewMode === 'split' || viewMode === 'preview') && (
            <div className="template-preview-pane">
              <div className="preview-scroll">
                <ResponseText
                  text={
                    content || 'No draft yet. Choose a record and prepare one.'
                  }
                />
              </div>
            </div>
          )}
        </div>

        <div className="ops-actions">
          <button
            type="button"
            disabled={!content}
            onClick={() => void copyMarkdown()}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied Markdown!' : 'Copy Markdown'}
          </button>
          <button disabled={!content} onClick={download}>
            <Download size={14} /> Download .md
          </button>
          <Link href="/admin/email">Open email outbox</Link>
        </div>
        <label>
          Save a copy to a client workspace
          <select
            value={businessId}
            onChange={(e) => setBusinessId(e.target.value)}
          >
            <option value="">Choose a workspace</option>
            {data?.businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={busy || !content.trim() || !title.trim() || !businessId}
          onClick={() => void save()}
        >
          Save document copy
        </button>
      </section>
    </div>
  );
}
