import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { getDb } from '@/db';
import { mediaRenderJobs } from '@/db/schema';
import { adminEmailAllowed } from '@/lib/admin-policy';
import { withRequestLog } from '@/lib/request-log';

async function GETHandler(request: Request) {
  const user = await getChatGPTUser();
  if (!user)
    return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  if (!adminEmailAllowed(user.email))
    return NextResponse.json({ error: 'Not authorized.' }, { status: 403 });
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[a-zA-Z0-9_-]{1,150}$/.test(id))
    return NextResponse.json({ error: 'Invalid job id.' }, { status: 400 });
  try {
    const [job] = await getDb()
      .select({
        id: mediaRenderJobs.id,
        status: mediaRenderJobs.status,
        pollingUrl: mediaRenderJobs.pollingUrl,
        outputUrl: mediaRenderJobs.outputUrl,
      })
      .from(mediaRenderJobs)
      .where(
        and(
          eq(mediaRenderJobs.ownerId, user.userId),
          eq(mediaRenderJobs.providerJobId, id),
        ),
      )
      .limit(1);
    if (!job || job.status !== 'completed')
      return NextResponse.json(
        { error: 'Video is not available.' },
        { status: 404 },
      );
    const filename = `inline; filename="aksen-${id}.mp4"`;
    // Some gateway providers return the bytes rather than a link; those were
    // saved as a data URL when the render finished.
    const inline = job.outputUrl?.match(/^data:([^;,]+);base64,(.+)$/);
    if (inline)
      return new Response(Buffer.from(inline[2], 'base64'), {
        headers: {
          'Content-Type': inline[1],
          'Cache-Control': 'private, no-store',
          'Content-Disposition': filename,
        },
      });
    const range = request.headers.get('range');
    // Gateway renders are served from the file the provider hosts. Jobs from
    // before the move to the gateway still come from OpenRouter with its key.
    const gatewayJob = job.pollingUrl.startsWith('gateway:');
    if (gatewayJob && !job.outputUrl)
      return NextResponse.json(
        { error: 'Video is not available.' },
        { status: 404 },
      );
    const upstream = gatewayJob
      ? await fetch(job.outputUrl as string, {
          headers: range ? { Range: range } : {},
        })
      : await fetch(
          `https://openrouter.ai/api/v1/videos/${encodeURIComponent(id)}/content`,
          {
            headers: {
              Authorization: `Bearer ${process.env.OPENROUTER_API_KEY || ''}`,
              ...(range ? { Range: range } : {}),
            },
          },
        );
    if (!upstream.ok || !upstream.body)
      return NextResponse.json(
        { error: 'Provider video is no longer available.' },
        { status: 502 },
      );
    const headers = new Headers({
      'Content-Type': upstream.headers.get('content-type') || 'video/mp4',
      'Cache-Control': 'private, no-store',
      'Content-Disposition': filename,
    });
    for (const name of ['content-length', 'content-range', 'accept-ranges']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { error: 'Could not fetch the video.' },
      { status: 502 },
    );
  }
}

export const GET = withRequestLog('/api/admin/media/video/content', GETHandler);
