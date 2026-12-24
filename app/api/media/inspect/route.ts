import { NextRequest, NextResponse } from 'next/server';
import { extractFilenameFromUrl } from '@/lib/utils/media-math';
import { safeFetchPublic } from '@/lib/server/url-safety';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let rawUrl = '';
  try {
    const body = (await req.json()) as { url?: unknown };
    if (typeof body.url !== 'string') {
      return NextResponse.json({ error: 'Please provide a URL string.' }, { status: 400 });
    }
    rawUrl = body.url.trim();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  try {
    let result = await safeFetchPublic(rawUrl, { method: 'HEAD', timeoutMs: 8000 });
    if (result.response.status === 405 || result.response.status === 403 || !result.response.headers.get('content-type')) {
      result = await safeFetchPublic(rawUrl, {
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
        timeoutMs: 8000,
      });
      await result.response.body?.cancel().catch(() => {});
    }

    const { response, finalUrl, redirects } = result;
    const contentType = response.headers.get('content-type') || '';
    const mime = contentType.split(';')[0].trim().toLowerCase();
    const mediaKind = mime.startsWith('image/')
      ? 'image'
      : mime.startsWith('audio/')
        ? 'audio'
        : mime.startsWith('video/')
          ? 'video'
          : 'other';

    const contentRange = response.headers.get('content-range');
    let sizeBytes: number | null = null;
    if (contentRange) {
      const m = contentRange.match(/\/(\d+)$/);
      if (m?.[1]) sizeBytes = Number.parseInt(m[1], 10);
    }
    if (sizeBytes === null) {
      const len = response.headers.get('content-length');
      if (len && /^\d+$/.test(len)) sizeBytes = Number.parseInt(len, 10);
    }

    const filename = extractFilenameFromUrl(finalUrl, response.headers.get('content-disposition'));
    return NextResponse.json({
      ok: response.ok || response.status === 206,
      status: response.status,
      statusText: response.statusText,
      finalUrl,
      redirects,
      contentType: mime || 'unknown',
      mediaKind,
      sizeBytes,
      filename,
      acceptRanges: response.headers.get('accept-ranges') || 'unknown',
      corsOrigin: response.headers.get('access-control-allow-origin') || null,
      cacheControl: response.headers.get('cache-control') || null,
      lastModified: response.headers.get('last-modified') || null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to inspect this URL.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
