import { NextRequest, NextResponse } from 'next/server';
import { validateExternalHttpUrl } from '@/lib/utils/media-math';
import { readCappedBytes, safeFetchPublic } from '@/lib/server/url-safety';

export const runtime = 'nodejs';

const MAX_HTML_BYTES = 2 * 1024 * 1024;
const MAX_IMAGES = 100;

function resolveCandidate(raw: string, base: string): string | null {
  const cleaned = raw.trim().replace(/&amp;/g, '&');
  if (!cleaned || cleaned.startsWith('data:') || cleaned.startsWith('blob:') || cleaned.startsWith('javascript:')) {
    return null;
  }
  try {
    const full = new URL(cleaned, base).toString();
    return validateExternalHttpUrl(full).ok ? full : null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let rawUrl = '';
  try {
    const body = (await req.json()) as { url?: unknown };
    if (typeof body.url !== 'string') {
      return NextResponse.json({ error: 'Please provide a public webpage URL.' }, { status: 400 });
    }
    rawUrl = body.url.trim();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  try {
    const { response, finalUrl } = await safeFetchPublic(rawUrl, { method: 'GET', timeoutMs: 10000 });
    if (!response.ok) {
      return NextResponse.json({ error: `Remote site responded with HTTP ${response.status}.` }, { status: 400 });
    }
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return NextResponse.json(
        { error: 'The URL did not return an HTML webpage. Try a direct image URL tool instead.' },
        { status: 400 }
      );
    }

    const bytes = await readCappedBytes(response, MAX_HTML_BYTES);
    const html = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const seen = new Set<string>();
    const images: Array<{ url: string; source: string; alt?: string }> = [];

    const push = (candidate: string | undefined, source: string, alt?: string) => {
      if (!candidate || images.length >= MAX_IMAGES) return;
      const resolved = resolveCandidate(candidate, finalUrl);
      if (!resolved || seen.has(resolved)) return;
      seen.add(resolved);
      images.push({ url: resolved, source, alt: alt?.slice(0, 120) });
    };

    // OpenGraph & Twitter meta images
    const metaRegex = /<meta\b[^>]*>/gi;
    for (const m of html.matchAll(metaRegex)) {
      const tag = m[0];
      const prop = tag.match(/(?:property|name)=["']([^"']+)["']/i)?.[1]?.toLowerCase();
      if (prop === 'og:image' || prop === 'og:image:secure_url' || prop === 'twitter:image') {
        const content = tag.match(/content=["']([^"']+)["']/i)?.[1];
        push(content, prop);
      }
    }

    // <img> tags
    const imgRegex = /<img\b[^>]*>/gi;
    for (const m of html.matchAll(imgRegex)) {
      const tag = m[0];
      const alt = tag.match(/alt=["']([^"']*)["']/i)?.[1];
      const src =
        tag.match(/(?:data-src|src)=["']([^"']+)["']/i)?.[1];
      push(src, 'img', alt);
      const srcset = tag.match(/srcset=["']([^"']+)["']/i)?.[1];
      if (srcset) {
        const parts = srcset.split(',');
        for (const p of parts.slice(0, 2)) {
          push(p.trim().split(/\s+/)[0], 'srcset', alt);
        }
      }
    }

    // CSS background-image URLs
    const bgRegex = /background(?:-image)?\s*:[^;}]*url\(\s*["']?([^"')]+)["']?\s*\)/gi;
    for (const m of html.matchAll(bgRegex)) {
      push(m[1], 'css');
    }

    return NextResponse.json({
      pageUrl: finalUrl,
      count: images.length,
      images,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to extract images from this page.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
