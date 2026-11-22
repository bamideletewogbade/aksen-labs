import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { agentDesks } from '@/lib/agent-desks';

/**
 * One card per desk. Uses clean editorial numbering rather than stock icons so
 * each job reads like a clear operational role. `compact` drops the hand-over
 * line when the surrounding section already states it.
 */
export function AgentDeskGrid({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`ag-desks ${compact ? 'is-compact' : ''}`}>
      {agentDesks.map((desk, index) => {
        const href = compact ? `/agents#${desk.id}` : desk.href;
        const number = String(index + 1).padStart(2, '0');
        const title = (
          <>
            <span className="refresh-small-index" aria-hidden="true">
              {number}
            </span>
            {desk.title}
            {href && (
              <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
          </>
        );
        return (
          <article
            className="ag-desk"
            id={compact ? undefined : desk.id}
            key={desk.id}
          >
            <h3>{href ? <Link href={href}>{title}</Link> : title}</h3>
            <p>{desk.line}</p>
            {!compact && (
              <p className="ag-desk-hand">
                <span>Comes to you</span>
                {desk.handsOver}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
