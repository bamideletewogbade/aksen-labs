/**
 * Whether the public front desk is answering with its model, for the Today
 * screen.
 *
 * Since 26 Nov 2026 a visitor never sees the desk fail: when the model cannot
 * be reached, the backup (lib/front-desk-backup.ts) answers instead. That is
 * right for the visitor and wrong for the owner, because a dead key would
 * otherwise go unnoticed for weeks. So the founder hears about it here, before
 * anyone else has to.
 *
 * Read from the runs the desk already logs (channel 'front_desk_demo'): the
 * latest one decides. A success after a failure clears the warning.
 */

import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { agentRuns } from '@/db/schema';
import { aiConfigured } from './ai-routing';

export type FrontDeskHealth =
  | { state: 'ok' }
  | { state: 'no-key' }
  | { state: 'failing'; since: Date };

/** Older than this, a failure is history rather than news. */
const RECENT_MS = 7 * 24 * 60 * 60 * 1000;

export async function frontDeskHealth(): Promise<FrontDeskHealth> {
  if (!aiConfigured()) return { state: 'no-key' };
  try {
    const [latest] = await getDb()
      .select({ status: agentRuns.status, createdAt: agentRuns.createdAt })
      .from(agentRuns)
      .where(eq(agentRuns.channel, 'front_desk_demo'))
      .orderBy(desc(agentRuns.createdAt))
      .limit(1);
    if (
      latest?.status === 'error' &&
      latest.createdAt &&
      Date.now() - latest.createdAt.getTime() < RECENT_MS
    )
      return { state: 'failing', since: latest.createdAt };
  } catch {
    // Not knowing is not the same as failing. Say nothing rather than alarm.
  }
  return { state: 'ok' };
}
