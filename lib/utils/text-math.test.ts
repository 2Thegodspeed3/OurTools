import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeKhmerText,
  calculateLoanPayment,
  calculateProfitMargin,
  checkKhmerUnicode,
  cleanRomanizedKhmer,
  computeLineDiff,
  contrastRatio,
  convertCase,
  convertUnit,
  countTextStats,
  decodeBase64Unicode,
  encodeBase64Unicode,
  evaluatePasswordStrength,
  hexToRgb,
  hslToRgb,
  minifyCss,
  parsePageRange,
  removeDuplicateLines,
  rgbToHex,
  rgbToHsl,
} from './text-math';
import { CATEGORIES, TOOLS, searchTools } from '../tools-registry';

test('registry exposes exactly 102 unique tools across 11 categories', () => {
  assert.equal(CATEGORIES.length, 11);
  assert.equal(TOOLS.length, 102);
  const slugs = new Set(TOOLS.map((t) => t.slug));
  assert.equal(slugs.size, 102);
});

test('searchTools matches English and Khmer queries', () => {
  assert.ok(searchTools('pdf').length >= 8);
  assert.ok(searchTools('ខ្មែរ').length >= 3);
  assert.equal(searchTools('usd-khr-nonexistent-xyz').length, 0);
});

test('parsePageRange validates and sorts page ranges', () => {
  assert.deepEqual(parsePageRange('1-3, 5, 2', 10), { pages: [1, 2, 3, 5] });
  assert.ok(parsePageRange('0-2', 5).error);
  assert.ok(parsePageRange('1-9', 5).error);
  assert.ok(parsePageRange('', 5).error);
});

test('countTextStats and convertCase work accurately', () => {
  const stats = countTextStats('Hello world.\n\nSecond paragraph here!');
  assert.equal(stats.words, 5);
  assert.equal(stats.paragraphs, 2);
  assert.equal(stats.sentences, 2);
  assert.equal(convertCase('hello world_test', 'camel'), 'helloWorldTest');
  assert.equal(convertCase('HelloWorld', 'kebab'), 'hello-world');
  assert.equal(convertCase('hello world', 'title'), 'Hello World');
});

test('removeDuplicateLines and computeLineDiff handle duplicates and changes', () => {
  const dedup = removeDuplicateLines('Apple\napple\nBanana\n\nApple', {
    caseSensitive: false,
    removeEmpty: true,
  });
  assert.equal(dedup.output, 'Apple\nBanana');
  assert.equal(dedup.removedCount, 3);

  const diff = computeLineDiff('a\nb\nc', 'a\nx\nc');
  assert.equal(diff.some((l) => l.type === 'removed' && l.text === 'b'), true);
  assert.equal(diff.some((l) => l.type === 'added' && l.text === 'x'), true);
});

test('CSS minifier and Base64 Unicode roundtrip preserve Khmer', () => {
  assert.equal(minifyCss('/* comment */ .a { color : red ; }'), '.a{color:red}');
  const sample = 'សួស្តី OurTools 2026!';
  assert.equal(decodeBase64Unicode(encodeBase64Unicode(sample)), sample);
});

test('Khmer text analyzer, unicode checker, and romanized cleaner', () => {
  const stats = analyzeKhmerText('សួស្តីកម្ពុជា\u200B២០២៦');
  assert.ok(stats.khmerCodePoints > 0);
  assert.equal(stats.khmerDigits, 4);
  assert.equal(stats.zeroWidthSpaces, 1);

  const check = checkKhmerUnicode('សួស្តី \uE001 \uFFFD');
  assert.equal(check.issues.length, 2);

  const cleaned = cleanRomanizedKhmer('  soursdey   bong  ,  sok  sabay   te  ??  ', {
    capitalizeSentences: true,
  });
  assert.equal(cleaned, 'Soursdey bong, sok sabay te?');
});

test('color conversions and WCAG contrast ratios', () => {
  assert.deepEqual(hexToRgb('#8B5CF6'), { r: 139, g: 92, b: 246 });
  assert.equal(rgbToHex(139, 92, 246), '#8B5CF6');
  const hsl = rgbToHsl(139, 92, 246);
  const back = hslToRgb(hsl.h, hsl.s, hsl.l);
  assert.ok(Math.abs(back.r - 139) <= 2);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('loan, profit margin, password strength, and unit converter', () => {
  const loan = calculateLoanPayment(12000, 0, 1);
  assert.equal(loan.monthlyPayment, 1000);
  const profit = calculateProfitMargin(60, 100);
  assert.equal(profit.profit, 40);
  assert.equal(profit.marginPercent, 40);
  assert.ok(evaluatePasswordStrength('password123').score < 50);
  assert.ok(evaluatePasswordStrength('K9#vQ2!mZ8$pL4@xR').level === 'strong');
  assert.equal(Math.round(convertUnit(100, 'temperature', 'c', 'f')), 212);
  assert.equal(Math.round(convertUnit(1, 'length', 'km', 'm')), 1000);
});
