import { NextRequest, NextResponse } from 'next/server';
import {
  extractFilenameFromUrl,
  isAllowedMediaContentType,
  type MediaKind,
} from '@/lib/utils/media-math';
import { readCappedBytes, safeFetchPublic } from '@/lib/server/url-safety';

export const runtime = 'nodejs';

const MAX_PROXY_BYTES = 25 * 1024 * 1024;

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get('url')?.trim() || '';
  const expectedParam = req.nextUrl.searchParams.get('kind');
  const expectedKind: MediaKind | undefined =
    expectedParam === 'image' || expectedParam === 'audio' || expectedParam === 'video'
      ? expectedParam
      : undefined;
  const inline = req.nextUrl.searchParams.get('inline') === '1';

  if (!rawUrl) {
    return NextResponse.json({ error: 'Missing url parameter.' }, { status: 400 });
  }

  try {
    const { response, finalUrl } = await safeFetchPublic(rawUrl, { method: 'GET', timeoutMs: 15000 });
    if (!response.ok) {
      return NextResponse.json(
        { error: `Remote server returned HTTP ${response.status}. The file may require authentication or be unavailable.` },
        { status: 400 }
      );
    }

    const rawType = response.headers.get('content-type');
    if (!isAllowedMediaContentType(rawType, expectedKind)) {
      return NextResponse.json(
        { error: `Blocked non-matching content type (${rawType || 'unknown'}). Only public direct media files are allowed.` },
        { status: 400 }
      );
    }

    const bytes = await readCappedBytes(response, MAX_PROXY_BYTES);
    const mime = (rawType || 'application/octet-stream').split(';')[0].trim().toLowerCase();
    const filename = extractFilenameFromUrl(finalUrl, response.headers.get('content-disposition'));
    const disposition = inline ? 'inline' : `attachment; filename="${filename}"`;

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Content-Length': String(bytes.byteLength),
        'Content-Disposition': disposition,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "sandbox; default-src 'none'",
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to fetch this public media URL.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
