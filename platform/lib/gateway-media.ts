/**
 * Images and video through Vercel AI Gateway.
 *
 * Media Studio called OpenRouter's /images and /videos directly, so when that
 * balance ran out it failed even though the gateway, which every chat call
 * already uses, was paid for and working. These go through the AI SDK's
 * gateway models instead. Loaded with a dynamic import from openrouter.ts, so
 * the SDK is only touched by calls that make media.
 *
 * Video keeps the shape the routes already have: start a job, save something
 * to poll with, ask again later. The gateway's handle is an opaque operation
 * object rather than a URL, so it is saved as JSON behind a "gateway:" prefix
 * in the same column, and anything without the prefix is an older OpenRouter
 * job that still resolves the old way.
 */
import { createGateway, generateImage } from 'ai';

export const GATEWAY_JOB_PREFIX = 'gateway:';

/** A reference image as the SDK wants it: base64 text, or the fetched bytes. */
async function referenceData(url: string): Promise<string | Uint8Array> {
  const inline = url.match(/^data:[^;,]+;base64,(.+)$/);
  if (inline) return inline[1];
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok)
    throw new Error(`Reference image returned ${response.status}.`);
  return new Uint8Array(await response.arrayBuffer());
}

function costDollars(metadata: unknown): number | undefined {
  const cost = (metadata as { gateway?: { cost?: unknown } } | undefined)
    ?.gateway?.cost;
  const dollars = typeof cost === 'string' ? Number(cost) : cost;
  return typeof dollars === 'number' && Number.isFinite(dollars)
    ? dollars
    : undefined;
}

/**
 * OpenAI's image models take a pixel size, not a ratio, and the gateway drops
 * a ratio it cannot pass on, so a 16:9 request came back square. The nearest
 * of the three sizes they offer stands in.
 */
function openAiSize(aspectRatio?: string): string | undefined {
  if (!aspectRatio) return undefined;
  const [w, h] = aspectRatio.split(':').map(Number);
  if (!w || !h) return undefined;
  if (w === h) return '1024x1024';
  return w > h ? '1536x1024' : '1024x1536';
}

export async function gatewayImage(options: {
  apiKey: string;
  model: string;
  prompt: string;
  referenceUrls: string[];
  aspectRatio?: string;
  size?: string;
  signal: AbortSignal;
}): Promise<{ base64: string; mediaType: string; costDollars?: number }> {
  const gateway = createGateway({ apiKey: options.apiKey });
  const images = await Promise.all(options.referenceUrls.map(referenceData));
  const sized = options.model.startsWith('openai/');
  const size = options.size || (sized ? openAiSize(options.aspectRatio) : '');
  const result = await generateImage({
    model: gateway.imageModel(options.model),
    prompt: images.length ? { text: options.prompt, images } : options.prompt,
    ...(options.aspectRatio && !sized
      ? { aspectRatio: options.aspectRatio as `${number}:${number}` }
      : {}),
    ...(size ? { size: size as `${number}x${number}` } : {}),
    // A retry is a second bill for an image nobody saw; one attempt, and the
    // route tells the person to try again.
    maxRetries: 0,
    abortSignal: options.signal,
  });
  return {
    base64: result.image.base64,
    mediaType: result.image.mediaType || 'image/png',
    costDollars: costDollars(result.calls[0]?.providerMetadata),
  };
}

export async function gatewayVideoStart(options: {
  apiKey: string;
  model: string;
  prompt: string;
  referenceUrls: string[];
  duration?: number;
  aspectRatio?: string;
  generateAudio?: boolean;
}): Promise<{ id: string; pollingUrl: string; status: string }> {
  const gateway = createGateway({ apiKey: options.apiKey });
  const references = await Promise.all(
    options.referenceUrls.map(async (url) => ({
      type: 'file' as const,
      mediaType: url.match(/^data:([^;,]+)/)?.[1] || 'image/png',
      data: await referenceData(url),
    })),
  );
  const model = gateway.videoModel(options.model);
  // Optional in the model interface; the gateway's video model has both.
  if (!model.doStart) throw new Error('This video model cannot start a job.');
  const started = await model.doStart({
    prompt: options.prompt,
    n: 1,
    aspectRatio: options.aspectRatio as `${number}:${number}` | undefined,
    resolution: undefined,
    duration: options.duration,
    fps: undefined,
    seed: undefined,
    generateAudio: options.generateAudio,
    image: undefined,
    frameImages: undefined,
    inputReferences: references.length ? references : undefined,
    providerOptions: {},
  } as Parameters<NonNullable<typeof model.doStart>>[0]);
  return {
    // Our own id for the routes and the URL, since the gateway's handle is
    // not a short string.
    id: crypto.randomUUID(),
    pollingUrl: GATEWAY_JOB_PREFIX + JSON.stringify(started.operation),
    status: 'pending',
  };
}

export async function gatewayVideoStatus(options: {
  apiKey: string;
  model: string;
  pollingUrl: string;
}): Promise<{
  status: string;
  unsignedUrls?: string[];
  error?: string;
  costDollars?: number;
}> {
  const gateway = createGateway({ apiKey: options.apiKey });
  const operation: unknown = JSON.parse(
    options.pollingUrl.slice(GATEWAY_JOB_PREFIX.length),
  );
  const model = gateway.videoModel(options.model);
  if (!model.doStatus)
    throw new Error('This video model cannot report status.');
  const result = await model.doStatus({ operation } as Parameters<
    NonNullable<typeof model.doStatus>
  >[0]);
  if (result.status === 'error')
    return { status: 'failed', error: result.error };
  if (result.status !== 'completed') return { status: 'pending' };
  // A hosted file comes back as a URL; a few providers send the bytes, which
  // are kept as a data URL so the content route can serve either.
  const urls = result.videos.map((video) =>
    video.type === 'url'
      ? video.url
      : `data:${video.mediaType};base64,${typeof video.data === 'string' ? video.data : Buffer.from(video.data).toString('base64')}`,
  );
  return {
    status: 'completed',
    unsignedUrls: urls,
    costDollars: costDollars(result.providerMetadata),
  };
}
