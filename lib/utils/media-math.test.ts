import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAspectRatioLabel,
  computeCollageCells,
  extractFilenameFromUrl,
  formatDuration,
  formatElapsedMs,
  formatTimecode,
  getUpscaleDimensions,
  isAllowedMediaContentType,
  isPublicHostname,
  isPublicIp,
  parseTimecode,
  sanitizeDownloadFilename,
  validateExternalHttpUrl,
} from './media-math';

test('timecode and duration formatting & parsing', () => {
  assert.equal(parseTimecode('90'), 90);
  assert.equal(parseTimecode('1:30'), 90);
  assert.equal(parseTimecode('01:02:03.5'), 3723.5);
  assert.equal(parseTimecode('1:75'), null);
  assert.equal(parseTimecode(''), null);
  assert.equal(formatTimecode(3723.5, true), '01:02:03.500');
  assert.equal(formatDuration(125), '2:05');
  assert.equal(formatDuration(3661), '1:01:01');
  assert.equal(formatElapsedMs(450), '450ms');
  assert.equal(formatElapsedMs(2300), '2.3s');
  assert.equal(formatElapsedMs(65000), '1m 5s');
});

test('public URL and IP validation blocks private, loopback, metadata, and obfuscated hosts', () => {
  assert.equal(isPublicIp('8.8.8.8'), true);
  assert.equal(isPublicIp('1.1.1.1'), true);
  assert.equal(isPublicIp('127.0.0.1'), false);
  assert.equal(isPublicIp('10.0.0.1'), false);
  assert.equal(isPublicIp('172.16.5.1'), false);
  assert.equal(isPublicIp('192.168.1.1'), false);
  assert.equal(isPublicIp('169.254.169.254'), false);
  assert.equal(isPublicIp('0.0.0.0'), false);
  assert.equal(isPublicIp('::1'), false);
  assert.equal(isPublicIp('::ffff:127.0.0.1'), false);
  assert.equal(isPublicIp('fe80::1'), false);
  assert.equal(isPublicIp('fd00::1'), false);

  assert.equal(isPublicHostname('example.com'), true);
  assert.equal(isPublicHostname('localhost'), false);
  assert.equal(isPublicHostname('metadata.google.internal'), false);
  assert.equal(isPublicHostname('2130706433'), false);
  assert.equal(isPublicHostname('0x7f000001'), false);
  assert.equal(isPublicHostname('0177.0.0.1'), false);

  assert.equal(validateExternalHttpUrl('https://example.com/photo.jpg').ok, true);
  assert.equal(validateExternalHttpUrl('file:///etc/passwd').ok, false);
  assert.equal(validateExternalHttpUrl('http://127.0.0.1:3000/').ok, false);
  assert.equal(validateExternalHttpUrl('http://169.254.169.254/latest/meta-data/').ok, false);
  assert.equal(validateExternalHttpUrl('https://user:pass@example.com/file.mp4').ok, false);
});

test('content type allowlist and filename sanitization', () => {
  assert.equal(isAllowedMediaContentType('image/jpeg; charset=utf-8', 'image'), true);
  assert.equal(isAllowedMediaContentType('text/html', 'image'), false);
  assert.equal(isAllowedMediaContentType('audio/mpeg', 'audio'), true);
  assert.equal(isAllowedMediaContentType('video/mp4', 'video'), true);
  assert.equal(isAllowedMediaContentType('video/mp4', 'audio'), false);

  assert.equal(sanitizeDownloadFilename('../../etc/passwd'), 'etc-passwd');
  assert.equal(sanitizeDownloadFilename('my:photo?.png'), 'my-photo-.png');
  assert.equal(extractFilenameFromUrl('https://cdn.example.com/assets/clip.mp4?token=123'), 'clip.mp4');
  assert.equal(
    extractFilenameFromUrl('https://cdn.example.com/dl', 'attachment; filename="track.mp3"'),
    'track.mp3'
  );
});

test('collage grid math, upscale dimension capping, and aspect ratio labels', () => {
  const grid = computeCollageCells(4, 'grid', 1000, 1000, 20);
  assert.equal(grid.length, 4);
  assert.ok(grid.every((c) => c.w > 0 && c.h > 0));

  const mosaic = computeCollageCells(3, 'mosaic', 1200, 800, 16);
  assert.equal(mosaic.length, 3);
  assert.ok(mosaic[0].w > mosaic[1].w);

  assert.deepEqual(getUpscaleDimensions(800, 600, 2, 4096), { width: 1600, height: 1200, capped: false });
  assert.equal(getUpscaleDimensions(2000, 1000, 4, 4096).capped, true);
  assert.equal(getUpscaleDimensions(2000, 1000, 4, 4096).width, 4096);

  assert.equal(computeAspectRatioLabel(1920, 1080), '16:9');
  assert.equal(computeAspectRatioLabel(1080, 1080), '1:1');
});
