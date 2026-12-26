import type { Metadata } from 'next';
import type { ToolCategoryId, ToolDefinition } from '@/types/tool';
import { CATEGORY_BY_ID, TOOLS } from '@/lib/tools-registry';

export const SITE_URL = 'https://osjatool.vercel.app';
export const SITE_NAME = 'OSJA';
export const SITE_TAGLINE = 'Everything you need. One place.';
export const DEFAULT_OG_IMAGE = '/assets/github-banner.png';
export const SITE_LOGO_PATH = '/pwa-512x512.png';
export const CREATOR_FACEBOOK_URL =
  'https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr';
export const LATEST_RELEASE_DATE = new Date('2026-12-25T00:00:00.000Z');

export const INDEXABLE_STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
}> = [
  { path: '', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/tools', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/categories', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/changelog', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/privacy', changeFrequency: 'monthly', priority: 0.4 },
];

export const NON_INDEXABLE_ROUTES = ['/favorites', '/recent', '/settings'];

/**
 * Resolves the canonical production origin.
 * Never leaks localhost or ephemeral preview domains into canonicals, sitemaps, or JSON-LD.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit && /^https?:\/\//i.test(explicit)) {
    return explicit.replace(/\/+$/, '');
  }
  if (
    process.env.VERCEL_ENV === 'production' &&
    process.env.VERCEL_PROJECT_PRODUCTION_URL
  ) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, '')}`;
  }
  return SITE_URL;
}

export function absoluteUrl(path = '/'): string {
  const base = getSiteUrl();
  if (!path || path === '/') return base;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized.replace(/\/+$/, '')}`;
}

export function truncateClean(text: string, maxLen: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const slice = normalized.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLen * 0.65 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[.,;:\-—–]+$/, '')}.`;
}

const CATEGORY_SCHEMA_MAP: Record<ToolCategoryId, string> = {
  pdf: 'BusinessApplication',
  image: 'MultimediaApplication',
  audio: 'MultimediaApplication',
  video: 'MultimediaApplication',
  downloader: 'UtilitiesApplication',
  text: 'UtilitiesApplication',
  developer: 'DeveloperApplication',
  calculators: 'FinanceApplication',
  design: 'DesignApplication',
  social: 'SocialNetworkingApplication',
  cambodia: 'UtilitiesApplication',
};

const CATEGORY_TITLE_HINT: Record<ToolCategoryId, string> = {
  pdf: 'Free Online PDF Tool',
  image: 'Free Online Image Tool',
  audio: 'Free Online Audio Tool',
  video: 'Free Online Video Tool',
  downloader: 'Free Media Tool',
  text: 'Free Online Text Tool',
  developer: 'Free Developer Tool',
  calculators: 'Free Online Calculator',
  design: 'Free Design Tool',
  social: 'Free Social Media Tool',
  cambodia: 'Free Online Utility',
};

export function buildToolSeoTitle(tool: ToolDefinition): string {
  const withHint = `${tool.nameEn} — ${CATEGORY_TITLE_HINT[tool.category]} | ${SITE_NAME}`;
  if (withHint.length <= 62) return withHint;

  const withShortHint = `${tool.nameEn} — Free Online Tool | ${SITE_NAME}`;
  if (withShortHint.length <= 62) return withShortHint;

  const simple = `${tool.nameEn} | ${SITE_NAME}`;
  if (simple.length <= 62) return simple;

  return `${truncateClean(tool.nameEn, 50).replace(/\.$/, '')} | ${SITE_NAME}`;
}

export function buildToolSeoDescription(tool: ToolDefinition): string {
  const base = tool.descriptionEn.replace(/\s+/g, ' ').trim();
  if (base.length >= 115 && base.length <= 160) return base;
  if (base.length > 160) return truncateClean(base, 158);

  const normalized = base.endsWith('.') ? base : `${base}.`;
  const alreadyMentionsBrowser = /browser|local/i.test(base);
  const suffix = tool.requiresNetwork
    ? ' Free to use with English & Khmer support on OSJA.'
    : alreadyMentionsBrowser
      ? ' Free to use with no sign-up required on OSJA.'
      : ' Runs privately in your browser with no sign-up required.';
  const combined = `${normalized}${suffix}`;
  if (combined.length <= 160) return combined;

  const shorterSuffix = tool.requiresNetwork
    ? ' Free on OSJA in English & Khmer.'
    : alreadyMentionsBrowser
      ? ' Free, fast, and no sign-up on OSJA.'
      : ' Free, fast, and runs locally on OSJA.';
  const shorter = `${normalized}${shorterSuffix}`;
  if (shorter.length <= 160) return shorter;

  return normalized;
}

export interface ToolSeoGuide {
  overviewEn: string;
  overviewKm: string;
  stepsEn: string[];
  stepsKm: string[];
  highlightsEn: string[];
  highlightsKm: string[];
}

export function buildToolSeoGuide(tool: ToolDefinition): ToolSeoGuide {
  const category = CATEGORY_BY_ID[tool.category];
  const localEn = tool.requiresNetwork
    ? 'Validates public URLs cleanly before processing so requests stay transparent and predictable.'
    : 'Processes your input directly inside your browser so files and data stay on your device.';
  const localKm = tool.requiresNetwork
    ? 'ផ្ទៀងផ្ទាត់តំណ URL សាធារណៈមុនពេលដំណើរការ ដើម្បីឱ្យមានសុវត្ថិភាព និងច្បាស់លាស់។'
    : 'ដំណើរការផ្ទាល់នៅក្នុងកម្មវិធីរុករករបស់អ្នក ដូច្នេះឯកសារ និងទិន្នន័យរក្សាទុកលើឧបករណ៍អ្នកផ្ទាល់។';

  const defaultStepsByCategory: Record<
    ToolCategoryId,
    { en: string[]; km: string[] }
  > = {
    pdf: {
      en: [
        'Drop your PDF or image files into the tool panel, or click to select them from your device.',
        'Adjust page selection, order, rotation, or export settings until the preview matches your goal.',
        'Click the action button to generate and download your updated PDF directly in your browser.',
      ],
      km: [
        'ទម្លាក់ឯកសារ PDF ឬរូបភាពចូលក្នុងផ្ទាំងឧបករណ៍ ឬចុចដើម្បីជ្រើសរើសពីឧបករណ៍របស់អ្នក។',
        'កែសម្រួលជម្រើសទំព័រ លំដាប់ ការបង្វិល ឬការកំណត់នាំចេញតាមតម្រូវការ។',
        'ចុចប៊ូតុងដំណើរការ ដើម្បីទាញយកឯកសារ PDF ថ្មីផ្ទាល់នៅលើឧបករណ៍របស់អ្នក។',
      ],
    },
    image: {
      en: [
        'Upload one or more supported images into the dropzone above.',
        'Customize dimensions, format, quality, or visual options while reviewing the live preview.',
        'Export and save your processed image directly without uploading to a remote server.',
      ],
      km: [
        'បញ្ចូលរូបភាពមួយ ឬច្រើនដែលគាំទ្រទៅក្នុងប្រអប់ខាងលើ។',
        'កែសម្រួលទំហំ ទម្រង់ គុណភាព ឬជម្រើសរូបភាព និងពិនិត្យមើលការបង្ហាញជាមុន។',
        'នាំចេញ និងរក្សាទុករូបភាពរបស់អ្នកផ្ទាល់ដោយមិនចាំបាច់ផ្ទុកឡើងម៉ាស៊ីនមេ។',
      ],
    },
    audio: {
      en: [
        'Select an audio file from your computer or phone.',
        'Pick your target format, bitrate, trim range, or audio adjustment settings.',
        'Run the browser-based audio processor and download the finished track.',
      ],
      km: [
        'ជ្រើសរើសឯកសារសំឡេងពីកុំព្យូទ័រ ឬទូរស័ព្ទរបស់អ្នក។',
        'កំណត់ទម្រង់ គុណភាព ជួរកាត់ ឬការកែតម្រូវសំឡេងដែលអ្នកចង់បាន។',
        'ដំណើរការបម្លែងសំឡេងក្នុងកម្មវិធីរុករក និងទាញយកឯកសារសម្រេច។',
      ],
    },
    video: {
      en: [
        'Load your video or media clip from your device using the upload area.',
        'Configure output format, resolution, timing, or visual parameters as needed.',
        'Process locally with FFmpeg WebAssembly and download the resulting file when complete.',
      ],
      km: [
        'បញ្ចូលឯកសារវីដេអូ ឬមេឌៀពីឧបករណ៍របស់អ្នកតាមរយៈប្រអប់ផ្ទុក។',
        'កំណត់ទម្រង់លទ្ធផល កម្រិតបង្ហាញ ពេលវេលា ឬប៉ារ៉ាម៉ែត្រតាមតម្រូវការ។',
        'ដំណើរការក្នុងឧបករណ៍ជាមួយ FFmpeg WebAssembly និងទាញយកឯកសារពេលរួចរាល់។',
      ],
    },
    downloader: {
      en: [
        'Paste a publicly accessible, direct media URL into the input field.',
        'Inspect the fetched metadata or preview to confirm it points to the right asset.',
        'Download the verified file directly while respecting source copyright and permissions.',
      ],
      km: [
        'បិទភ្ជាប់តំណ URL មេឌៀផ្ទាល់ដែលអាចចូលប្រើជាសាធារណៈបាន។',
        'ពិនិត្យព័ត៌មានលម្អិត ឬការបង្ហាញជាមុនដើម្បីបញ្ជាក់ភាពត្រឹមត្រូវ។',
        'ទាញយកឯកសារដោយផ្ទាល់ដោយគោរពតាមសិទ្ធិអ្នកនិពន្ធ និងការអនុញ្ញាត។',
      ],
    },
    text: {
      en: [
        'Paste or type your text into the input editor.',
        'Choose the formatting, conversion, or analysis option you need.',
        'Review the live result and copy or export it with one click.',
      ],
      km: [
        'បិទភ្ជាប់ ឬវាយអត្ថបទរបស់អ្នកចូលក្នុងប្រអប់បញ្ចូល។',
        'ជ្រើសរើសជម្រើសរចនាប័ទ្ម បម្លែង ឬវិភាគដែលអ្នកត្រូវការ។',
        'ពិនិត្យមើលលទ្ធផលភ្លាមៗ ហើយចម្លង ឬនាំចេញដោយចុចតែមួយដង។',
      ],
    },
    developer: {
      en: [
        'Paste your code, JSON, hash input, URL, or pattern into the editor.',
        'Select formatting, validation, encoding, or generation options.',
        'Inspect the formatted output or error feedback and copy the result immediately.',
      ],
      km: [
        'បិទភ្ជាប់កូដ JSON តំណ URL ឬទិន្នន័យរបស់អ្នកចូលក្នុងប្រអប់។',
        'ជ្រើសរើសជម្រើសរៀបចំ ផ្ទៀងផ្ទាត់ កូដ ឬបង្កើតលទ្ធផល។',
        'ពិនិត្យមើលលទ្ធផល និងចម្លងយកទៅប្រើបានភ្លាមៗ។',
      ],
    },
    calculators: {
      en: [
        'Enter your figures into the labeled input fields.',
        'Adjust currency, rates, units, or calculation mode to match your scenario.',
        'Read the instant breakdown and update values anytime to compare results.',
      ],
      km: [
        'បញ្ចូលតួលេខរបស់អ្នកទៅក្នុងប្រអប់បញ្ចូលដែលបានកំណត់។',
        'កែសម្រួលរូបិយប័ណ្ណ អត្រា ឯកតា ឬរបៀបគណនាតាមស្ថានភាពជាក់ស្តែង។',
        'មើលលទ្ធផលលម្អិតភ្លាមៗ និងកែប្រែតម្លៃដើម្បីប្រៀបធៀប។',
      ],
    },
    design: {
      en: [
        'Pick starting colors, ratios, or style parameters in the workspace.',
        'Preview contrast, gradients, layers, or tokens interactively as you refine.',
        'Copy the ready-to-use CSS, HEX, RGB, or design values into your project.',
      ],
      km: [
        'ជ្រើសរើសពណ៌ចាប់ផ្តើម សមាមាត្រ ឬប៉ារ៉ាម៉ែត្ររចនា។',
        'ពិនិត្យមើលការផ្ទុយពណ៌ ក្រាដៀន ឬតម្លៃរចនាភ្លាមៗពេលកែប្រែ។',
        'ចម្លងកូដ CSS, HEX, RGB ឬតម្លៃរចនាទៅប្រើក្នុងគម្រោងរបស់អ្នក។',
      ],
    },
    social: {
      en: [
        'Enter your text, link, profile details, or metrics in the fields provided.',
        'Adjust platform style, layout options, or target settings.',
        'Preview the formatted result and copy or save it for publishing.',
      ],
      km: [
        'បញ្ចូលអត្ថបទ តំណ ព័ត៌មាន ឬទិន្នន័យទៅក្នុងប្រអប់ដែលបានផ្ដល់។',
        'កែសម្រួលរចនាប័ទ្ម ឬការកំណត់ឱ្យសមស្របតាមវេទិកា។',
        'ពិនិត្យមើលលទ្ធផល ហើយចម្លង ឬរក្សាទុកដើម្បីបង្ហោះ។',
      ],
    },
    cambodia: {
      en: [
        'Fill in the input fields or upload the text you want to convert or calculate.',
        'Confirm your preferred Khmer/English display, rate, or formatting settings.',
        'View the instant output and copy, share, or save it for everyday use.',
      ],
      km: [
        'បំពេញទិន្នន័យ ឬអត្ថបទដែលអ្នកចង់បម្លែង ឬគណនា។',
        'បញ្ជាក់ការកំណត់ភាសាខ្មែរ/អង់គ្លេស អត្រា ឬទម្រង់ដែលអ្នកចូលចិត្ត។',
        'មើលលទ្ធផលភ្លាមៗ ហើយចម្លង ឬរក្សាទុកសម្រាប់ប្រើប្រាស់ប្រចាំថ្ងៃ។',
      ],
    },
  };

  const categorySteps = defaultStepsByCategory[tool.category];
  return {
    overviewEn: `${tool.nameEn} is part of OSJA's ${category.nameEn} collection. ${tool.descriptionEn} ${localEn}`,
    overviewKm: `${tool.nameKm} ជាផ្នែកមួយនៃបណ្តុំ${category.nameKm}របស់ OSJA។ ${tool.descriptionKm} ${localKm}`,
    stepsEn:
      tool.instructionsEn && tool.instructionsEn.length > 0
        ? tool.instructionsEn
        : categorySteps.en,
    stepsKm:
      tool.instructionsKm && tool.instructionsKm.length > 0
        ? tool.instructionsKm
        : categorySteps.km,
    highlightsEn: [
      tool.requiresNetwork
        ? 'Validates public URLs cleanly before fetching'
        : 'Client-side privacy: files stay on your device',
      'Free to use with no account or sign-up required',
      'Responsive on desktop, tablet, iPhone, and Android',
      'Full English and Khmer interface support',
    ],
    highlightsKm: [
      tool.requiresNetwork
        ? 'ផ្ទៀងផ្ទាត់តំណ URL សាធារណៈមុនពេលទាញយក'
        : 'ឯកជនភាពខ្ពស់៖ ឯកសាររក្សាទុកលើឧបករណ៍អ្នកផ្ទាល់',
      'ឥតគិតថ្លៃ មិនចាំបាច់ចុះឈ្មោះគណនី',
      'ដំណើរការរលូនលើកុំព្យូទ័រ ថេប្លេត និងទូរស័ព្ទ',
      'គាំទ្រចំណុចប្រទាក់ជាភាសាខ្មែរ និងអង់គ្លេស',
    ],
  };
}

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  type?: 'website' | 'article';
}

export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
  type = 'website',
}: PageMetadataOptions): Metadata {
  const canonical = absoluteUrl(path);
  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical,
    },
    robots: noIndex
      ? {
          index: false,
          follow: true,
          googleBot: {
            index: false,
            follow: true,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type,
      locale: 'en_US',
      alternateLocale: ['km_KH'],
      images: [
        {
          url: absoluteUrl(DEFAULT_OG_IMAGE),
          width: 1280,
          height: 640,
          alt: title.includes(SITE_TAGLINE) ? title : `${title} — ${SITE_TAGLINE}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absoluteUrl(DEFAULT_OG_IMAGE)],
    },
  };
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(SITE_LOGO_PATH),
      width: 512,
      height: 512,
    },
    sameAs: [CREATOR_FACEBOOK_URL],
  };
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: 'OSJA Online Tools',
    url: siteUrl,
    description:
      'Free, privacy-first online tools in English and Khmer for PDFs, images, audio, video, text, developers, calculators, design, social media, and Cambodia utilities.',
    inLanguage: ['en', 'km'],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/tools?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildHomeSoftwareAppJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    url: getSiteUrl(),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires a modern web browser with JavaScript enabled.',
    inLanguage: ['en', 'km'],
    description: `${TOOLS.length} free, privacy-first browser utilities for PDFs, images, audio, video, text, developers, calculators, design, social media, and Cambodia productivity tools.`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function buildToolWebAppJsonLd(tool: ToolDefinition) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.nameEn,
    url: absoluteUrl(`/tools/${tool.slug}`),
    description: buildToolSeoDescription(tool),
    applicationCategory: CATEGORY_SCHEMA_MAP[tool.category],
    operatingSystem: 'All',
    browserRequirements: 'Requires a modern web browser with JavaScript enabled.',
    inLanguage: ['en', 'km'],
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildCollectionPageJsonLd({
  name,
  description,
  path,
}: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: ['en', 'km'],
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: getSiteUrl(),
    },
  };
}
