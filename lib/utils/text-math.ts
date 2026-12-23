// Pure, framework-independent utility logic for OurTools.
// Covered by fast node:test unit tests in lib/utils/text-math.test.ts.

export function parsePageRange(input: string, maxPages: number): { pages: number[]; error?: string } {
  const cleaned = input.trim();
  if (!cleaned) {
    return { pages: [], error: 'Enter at least one page number or range (e.g., 1-3, 5).' };
  }
  if (maxPages < 1) {
    return { pages: [], error: 'Document has no pages.' };
  }

  const result = new Set<number>();
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const bounds = part.split('-').map((b) => b.trim());
      if (bounds.length !== 2 || !/^\d+$/.test(bounds[0]) || !/^\d+$/.test(bounds[1])) {
        return { pages: [], error: `Invalid range "${part}". Use format like 1-3.` };
      }
      const start = Number(bounds[0]);
      const end = Number(bounds[1]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages) {
        return { pages: [], error: `Range "${part}" is out of bounds (1-${maxPages}).` };
      }
      const step = start <= end ? 1 : -1;
      for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
        result.add(i);
      }
    } else {
      if (!/^\d+$/.test(part)) {
        return { pages: [], error: `Invalid page number "${part}".` };
      }
      const page = Number(part);
      if (page < 1 || page > maxPages) {
        return { pages: [], error: `Page ${page} is out of bounds (1-${maxPages}).` };
      }
      result.add(page);
    }
  }

  const sorted = Array.from(result).sort((a, b) => a - b);
  return { pages: sorted };
}

export function countTextStats(text: string): {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeMinutes: number;
} {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const sentences = trimmed
    ? trimmed.split(/[.!?។៕]+/).map((s) => s.trim()).filter(Boolean).length
    : 0;
  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).length
    : 0;
  const lines = text ? text.split('\n').length : 0;
  const readingTimeMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;
  return { words, characters, charactersNoSpaces, sentences, paragraphs, lines, readingTimeMinutes };
}

export type CaseMode = 'upper' | 'lower' | 'title' | 'sentence' | 'camel' | 'snake' | 'kebab' | 'toggle';

export function convertCase(input: string, mode: CaseMode): string {
  switch (mode) {
    case 'upper':
      return input.toUpperCase();
    case 'lower':
      return input.toLowerCase();
    case 'title':
      return input.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
    case 'sentence':
      return input
        .toLowerCase()
        .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
    case 'camel': {
      const words = input.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
      return words
        .map((w, idx) =>
          idx === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join('');
    }
    case 'snake':
      return input
        .replace(/([a-z])([A-Z])/g, '$1_$2')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .toLowerCase();
    case 'kebab':
      return input
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase();
    case 'toggle':
      return Array.from(input)
        .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
        .join('');
  }
}

export function removeDuplicateLines(
  input: string,
  options: { caseSensitive?: boolean; trimLines?: boolean; removeEmpty?: boolean } = {}
): { output: string; removedCount: number; keptCount: number } {
  const { caseSensitive = true, trimLines = false, removeEmpty = false } = options;
  const rawLines = input.split('\n');
  const seen = new Set<string>();
  const kept: string[] = [];
  let removedCount = 0;

  for (const raw of rawLines) {
    const line = trimLines ? raw.trim() : raw;
    if (removeEmpty && line.trim() === '') {
      removedCount += 1;
      continue;
    }
    const key = caseSensitive ? line : line.toLowerCase();
    if (seen.has(key)) {
      removedCount += 1;
    } else {
      seen.add(key);
      kept.push(line);
    }
  }

  return { output: kept.join('\n'), removedCount, keptCount: kept.length };
}

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
  lineA?: number;
  lineB?: number;
}

export function computeLineDiff(textA: string, textB: string): DiffLine[] {
  const a = textA.split('\n');
  const b = textB.split('\n');
  const m = a.length;
  const n = b.length;

  // Classic LCS DP capped for large inputs to keep UI instant
  if (m * n > 250_000) {
    const maxLen = Math.max(m, n);
    const lines: DiffLine[] = [];
    for (let i = 0; i < maxLen; i += 1) {
      if (i < m && i < n && a[i] === b[i]) {
        lines.push({ type: 'same', text: a[i], lineA: i + 1, lineB: i + 1 });
      } else {
        if (i < m) lines.push({ type: 'removed', text: a[i], lineA: i + 1 });
        if (i < n) lines.push({ type: 'added', text: b[i], lineB: i + 1 });
      }
    }
    return lines;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      result.push({ type: 'same', text: a[i - 1], lineA: i, lineB: j });
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      result.push({ type: 'added', text: b[j - 1], lineB: j });
      j -= 1;
    } else if (i > 0) {
      result.push({ type: 'removed', text: a[i - 1], lineA: i });
      i -= 1;
    }
  }

  return result.reverse();
}

export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

export function encodeBase64Unicode(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBase64Unicode(input: string): string {
  const cleaned = input.trim();
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

// Khmer Unicode utilities (U+1780 - U+17FF, Khmer Symbols U+19E0 - U+19FF)
export interface KhmerTextStats {
  codePoints: number;
  graphemes: number;
  khmerCodePoints: number;
  khmerConsonants: number;
  khmerVowels: number;
  khmerDigits: number;
  khmerSymbols: number;
  wordsEstimated: number;
  lines: number;
  zeroWidthSpaces: number;
}

export function analyzeKhmerText(text: string): KhmerTextStats {
  const codePointList = Array.from(text);
  let khmerCodePoints = 0;
  let khmerConsonants = 0;
  let khmerVowels = 0;
  let khmerDigits = 0;
  let khmerSymbols = 0;
  let zeroWidthSpaces = 0;

  for (const ch of codePointList) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp === 0x200b) zeroWidthSpaces += 1;
    if ((cp >= 0x1780 && cp <= 0x17ff) || (cp >= 0x19e0 && cp <= 0x19ff)) {
      khmerCodePoints += 1;
      if (cp >= 0x1780 && cp <= 0x17a2) khmerConsonants += 1;
      else if (cp >= 0x17b6 && cp <= 0x17c5) khmerVowels += 1;
      else if (cp >= 0x17e0 && cp <= 0x17e9) khmerDigits += 1;
      else if ((cp >= 0x17d4 && cp <= 0x17dd) || (cp >= 0x19e0 && cp <= 0x19ff)) khmerSymbols += 1;
    }
  }

  let graphemes = codePointList.length;
  let wordsEstimated = 0;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    try {
      const gSeg = new Intl.Segmenter('km', { granularity: 'grapheme' });
      graphemes = Array.from(gSeg.segment(text)).length;
      const wSeg = new Intl.Segmenter('km', { granularity: 'word' });
      wordsEstimated = Array.from(wSeg.segment(text)).filter((s) => s.isWordLike).length;
    } catch {
      wordsEstimated = text.trim() ? text.trim().split(/[\s\u200B]+/).filter(Boolean).length : 0;
    }
  } else {
    wordsEstimated = text.trim() ? text.trim().split(/[\s\u200B]+/).filter(Boolean).length : 0;
  }

  const lines = text ? text.split('\n').length : 0;

  return {
    codePoints: codePointList.length,
    graphemes,
    khmerCodePoints,
    khmerConsonants,
    khmerVowels,
    khmerDigits,
    khmerSymbols,
    wordsEstimated,
    lines,
    zeroWidthSpaces,
  };
}

export interface UnicodeIssue {
  char: string;
  codePoint: string;
  index: number;
  issue: string;
  category: 'legacy-pua' | 'deprecated' | 'unusual-zw' | 'control' | 'replacement';
}

export function checkKhmerUnicode(text: string): {
  totalChars: number;
  khmerCount: number;
  latinCount: number;
  issues: UnicodeIssue[];
} {
  const chars = Array.from(text);
  let khmerCount = 0;
  let latinCount = 0;
  const issues: UnicodeIssue[] = [];

  chars.forEach((ch, index) => {
    const cp = ch.codePointAt(0) ?? 0;
    const hex = `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;

    if ((cp >= 0x1780 && cp <= 0x17ff) || (cp >= 0x19e0 && cp <= 0x19ff)) {
      khmerCount += 1;
      if (cp === 0x17a3 || cp === 0x17a4) {
        issues.push({
          char: ch,
          codePoint: hex,
          index,
          issue: 'Deprecated Khmer independent vowel (avoid in modern text).',
          category: 'deprecated',
        });
      } else if (cp === 0x17d8) {
        issues.push({
          char: ch,
          codePoint: hex,
          index,
          issue: 'Deprecated Khmer sign Beyyal (use ។ល។ instead).',
          category: 'deprecated',
        });
      } else if (cp === 0x17b4 || cp === 0x17b5) {
        issues.push({
          char: ch,
          codePoint: hex,
          index,
          issue: 'Discouraged Khmer inherent vowel invisible character.',
          category: 'deprecated',
        });
      }
    } else if ((cp >= 0x0041 && cp <= 0x005a) || (cp >= 0x0061 && cp <= 0x007a)) {
      latinCount += 1;
    } else if (cp >= 0xe000 && cp <= 0xf8ff) {
      issues.push({
        char: ch,
        codePoint: hex,
        index,
        issue: 'Private Use Area character (often from legacy Limon/ABC non-Unicode fonts).',
        category: 'legacy-pua',
      });
    } else if (cp === 0xfffd) {
      issues.push({
        char: ch,
        codePoint: hex,
        index,
        issue: 'Replacement character indicating corrupted encoding.',
        category: 'replacement',
      });
    } else if (cp === 0x200c || cp === 0x200d || cp === 0xfeff) {
      issues.push({
        char: '␣',
        codePoint: hex,
        index,
        issue:
          cp === 0xfeff
            ? 'Byte Order Mark (BOM) / zero-width no-break space inside text.'
            : 'Invisible zero-width joiner/non-joiner character.',
        category: 'unusual-zw',
      });
    } else if ((cp < 0x0020 && cp !== 0x000a && cp !== 0x000d && cp !== 0x0009) || (cp >= 0x007f && cp <= 0x009f)) {
      issues.push({
        char: '·',
        codePoint: hex,
        index,
        issue: 'Hidden ASCII/C1 control character.',
        category: 'control',
      });
    }
  });

  return { totalChars: chars.length, khmerCount, latinCount, issues };
}

export function cleanRomanizedKhmer(
  input: string,
  options: {
    collapseSpaces?: boolean;
    normalizePunctuation?: boolean;
    capitalizeSentences?: boolean;
    trimLines?: boolean;
    removeBlankLines?: boolean;
  } = {}
): string {
  const {
    collapseSpaces = true,
    normalizePunctuation = true,
    capitalizeSentences = false,
    trimLines = true,
    removeBlankLines = false,
  } = options;

  let text = input
    .replace(/\r\n/g, '\n')
    .replace(/[\u200B\u200C\u200D\uFEFF]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-');

  let lines = text.split('\n').map((line) => {
    let out = line;
    if (collapseSpaces) {
      out = out.replace(/[ \t]+/g, ' ');
    }
    if (normalizePunctuation) {
      out = out
        .replace(/\s+([,.;:!?])/g, '$1')
        .replace(/([,.;:!?])([^\s,.;:!?"')\]])/g, '$1 $2')
        .replace(/!{2,}/g, '!')
        .replace(/\?{2,}/g, '?')
        .replace(/\.{4,}/g, '...');
    }
    if (trimLines) {
      out = out.trim();
    }
    if (capitalizeSentences && out.length > 0) {
      out = out.replace(/(^|[.!?]\s+)([a-z])/g, (_, prefix: string, ch: string) => prefix + ch.toUpperCase());
    }
    return out;
  });

  if (removeBlankLines) {
    lines = lines.filter((line) => line.length > 0);
  }

  return lines.join('\n');
}

// Color utilities
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = hex.trim().replace(/^#/, '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function relativeLuminance(hex: string): number | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

export function contrastRatio(hexA: string, hexB: string): number | null {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  if (lumA === null || lumB === null) return null;
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

// Financial & calculator helpers
export function calculateLoanPayment(principal: number, annualRatePercent: number, years: number): {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
} {
  if (principal <= 0 || years <= 0) {
    return { monthlyPayment: 0, totalPayment: 0, totalInterest: 0 };
  }
  const n = Math.round(years * 12);
  const r = annualRatePercent / 100 / 12;
  if (r === 0) {
    return { monthlyPayment: principal / n, totalPayment: principal, totalInterest: 0 };
  }
  const monthlyPayment = (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
  const totalPayment = monthlyPayment * n;
  const totalInterest = totalPayment - principal;
  return { monthlyPayment, totalPayment, totalInterest };
}

export function calculateProfitMargin(cost: number, revenue: number): {
  profit: number;
  marginPercent: number;
  markupPercent: number;
} {
  const profit = revenue - cost;
  const marginPercent = revenue !== 0 ? (profit / revenue) * 100 : 0;
  const markupPercent = cost !== 0 ? (profit / cost) * 100 : 0;
  return { profit, marginPercent, markupPercent };
}

export function evaluatePasswordStrength(password: string): {
  score: number; // 0-100
  level: 'empty' | 'weak' | 'fair' | 'good' | 'strong';
  entropyBits: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  hasMinLength: boolean;
  isCommonPattern: boolean;
} {
  if (!password) {
    return {
      score: 0,
      level: 'empty',
      entropyBits: 0,
      hasLower: false,
      hasUpper: false,
      hasNumber: false,
      hasSymbol: false,
      hasMinLength: false,
      isCommonPattern: false,
    };
  }
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const hasMinLength = password.length >= 12;
  const lower = password.toLowerCase();
  const isCommonPattern =
    /(1234|password|qwerty|abc123|admin|letmein|111111|000000)/.test(lower) ||
    /(.)\1{3,}/.test(password);

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasNumber) pool += 10;
  if (hasSymbol) pool += 32;
  if (pool === 0) pool = 1;

  const entropyBits = Math.round(password.length * Math.log2(pool));
  let score = Math.min(100, Math.round((entropyBits / 80) * 100));
  if (password.length < 8) score = Math.min(score, 35);
  if (isCommonPattern) score = Math.max(5, score - 30);

  let level: 'weak' | 'fair' | 'good' | 'strong' = 'weak';
  if (score >= 80) level = 'strong';
  else if (score >= 60) level = 'good';
  else if (score >= 35) level = 'fair';

  return {
    score,
    level,
    entropyBits,
    hasLower,
    hasUpper,
    hasNumber,
    hasSymbol,
    hasMinLength,
    isCommonPattern,
  };
}

// Unit conversion
export type UnitCategory = 'length' | 'weight' | 'temperature' | 'area' | 'volume' | 'speed';

export const UNIT_DEFINITIONS: Record<
  Exclude<UnitCategory, 'temperature'>,
  Record<string, { label: string; toBase: number }>
> = {
  length: {
    mm: { label: 'Millimeters (mm)', toBase: 0.001 },
    cm: { label: 'Centimeters (cm)', toBase: 0.01 },
    m: { label: 'Meters (m)', toBase: 1 },
    km: { label: 'Kilometers (km)', toBase: 1000 },
    in: { label: 'Inches (in)', toBase: 0.0254 },
    ft: { label: 'Feet (ft)', toBase: 0.3048 },
    yd: { label: 'Yards (yd)', toBase: 0.9144 },
    mi: { label: 'Miles (mi)', toBase: 1609.344 },
  },
  weight: {
    mg: { label: 'Milligrams (mg)', toBase: 0.000001 },
    g: { label: 'Grams (g)', toBase: 0.001 },
    kg: { label: 'Kilograms (kg)', toBase: 1 },
    t: { label: 'Metric Tons (t)', toBase: 1000 },
    oz: { label: 'Ounces (oz)', toBase: 0.028349523125 },
    lb: { label: 'Pounds (lb)', toBase: 0.45359237 },
  },
  area: {
    cm2: { label: 'Square cm (cm²)', toBase: 0.0001 },
    m2: { label: 'Square m (m²)', toBase: 1 },
    km2: { label: 'Square km (km²)', toBase: 1_000_000 },
    ha: { label: 'Hectares (ha)', toBase: 10_000 },
    ac: { label: 'Acres (ac)', toBase: 4046.8564224 },
    ft2: { label: 'Square ft (ft²)', toBase: 0.09290304 },
  },
  volume: {
    ml: { label: 'Milliliters (mL)', toBase: 0.001 },
    l: { label: 'Liters (L)', toBase: 1 },
    m3: { label: 'Cubic m (m³)', toBase: 1000 },
    cup: { label: 'US Cups', toBase: 0.2365882365 },
    pt: { label: 'US Pints', toBase: 0.473176473 },
    gal: { label: 'US Gallons', toBase: 3.785411784 },
  },
  speed: {
    mps: { label: 'Meters/sec (m/s)', toBase: 1 },
    kmh: { label: 'Kilometers/hr (km/h)', toBase: 1 / 3.6 },
    mph: { label: 'Miles/hr (mph)', toBase: 0.44704 },
    knot: { label: 'Knots (kn)', toBase: 0.514444444 },
  },
};

export function convertUnit(value: number, category: UnitCategory, from: string, to: string): number {
  if (!Number.isFinite(value)) return 0;
  if (category === 'temperature') {
    let celsius = value;
    if (from === 'f') celsius = (value - 32) * (5 / 9);
    else if (from === 'k') celsius = value - 273.15;

    if (to === 'c') return celsius;
    if (to === 'f') return celsius * (9 / 5) + 32;
    if (to === 'k') return celsius + 273.15;
    return celsius;
  }
  const table = UNIT_DEFINITIONS[category];
  const fromDef = table[from];
  const toDef = table[to];
  if (!fromDef || !toDef) return 0;
  return (value * fromDef.toBase) / toDef.toBase;
}
