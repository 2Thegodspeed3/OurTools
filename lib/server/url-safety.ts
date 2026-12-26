import dns from 'node:dns/promises';
import net from 'node:net';
import { isPublicIp, validateExternalHttpUrl } from '@/lib/utils/media-math';

const MAX_REDIRECTS = 3;

export async function assertSafePublicUrl(raw: string): Promise<URL> {
  const check = validateExternalHttpUrl(raw);
  if (!check.ok) throw new Error(check.error);
  const url = check.url;
  const host = url.hostname.replace(/^\[|\]$/g, '');

  if (net.isIP(host)) {
    if (!isPublicIp(host)) {
      throw new Error('Private or loopback IP addresses are not allowed.');
    }
    return url;
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error('Could not resolve hostname. Check the URL and try again.');
  }
  if (!records.length) {
    throw new Error('Hostname did not resolve to any public address.');
  }
  for (const record of records) {
    if (!isPublicIp(record.address)) {
      throw new Error('This hostname resolves to a private or restricted network address.');
    }
  }
  return url;
}

export async function safeFetchPublic(
  rawUrl: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<{ response: Response; finalUrl: string; redirects: number }> {
  const { timeoutMs = 10000, ...rest } = init;
  let current = rawUrl;
  let redirects = 0;

  while (redirects <= MAX_REDIRECTS) {
    const safeUrl = await assertSafePublicUrl(current);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(safeUrl.toString(), {
        ...rest,
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'OSJAMediaHelper/1.0 (+https://toolioproject.vercel.app)',
          ...rest.headers,
        },
      });
      if (response.status >= 300 && response.status < 400) {
        const loc = response.headers.get('location');
        if (!loc) return { response, finalUrl: safeUrl.toString(), redirects };
        redirects += 1;
        if (redirects > MAX_REDIRECTS) {
          throw new Error('Too many redirects from the remote server.');
        }
        current = new URL(loc, safeUrl).toString();
        continue;
      }
      return { response, finalUrl: safeUrl.toString(), redirects };
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error('Too many redirects from the remote server.');
}

export async function readCappedBytes(response: Response, maxBytes: number): Promise<Uint8Array> {
  const declared = Number.parseInt(response.headers.get('content-length') || '0', 10);
  if (declared > maxBytes) {
    throw new Error(`File exceeds the ${Math.round(maxBytes / 1024 / 1024)} MB safety limit.`);
  }
  if (!response.body) return new Uint8Array(0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          throw new Error(`File exceeds the ${Math.round(maxBytes / 1024 / 1024)} MB safety limit.`);
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}
