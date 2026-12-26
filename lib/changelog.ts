export type ChangelogTag = 'new' | 'improved' | 'fixed' | 'performance';

export interface ChangelogItem {
  tag: ChangelogTag;
  textEn: string;
  textKm: string;
  href?: string;
  linkLabelEn?: string;
  linkLabelKm?: string;
}

export interface ChangelogRelease {
  version: string;
  dateEn: string;
  dateKm: string;
  titleEn: string;
  titleKm: string;
  summaryEn: string;
  summaryKm: string;
  items: ChangelogItem[];
}

export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    version: 'v2.3.0',
    dateEn: 'December 25, 2026',
    dateKm: '២៥ ធ្នូ ២០២៦',
    titleEn: 'Introducing OSJA — New Brand Identity & Vector Logo System',
    titleKm: 'សូមស្វាគមន៍មកកាន់ OSJA — អត្តសញ្ញាណ និងឡូហ្គោផ្លូវការថ្មី',
    summaryEn:
      'Rebranded the platform to OSJA (inspired by Ojas, meaning vitality and strength), featuring an original geometric vector logo, updated favicons, refined metadata, and preserved URLs across all 102 tools.',
    summaryKm:
      'បានប្តូរឈ្មោះវេទិកាជាផ្លូវការទៅជា OSJA ជាមួយឡូហ្គោវ៉ិចទ័រថ្មី រូបតំណាង favicon ថ្មី និងរក្សាទុកតំណ និងឧបករណ៍ទាំង ១០២ ឱ្យដំណើរការដូចដើម។',
    items: [
      {
        tag: 'new',
        textEn:
          'Created the custom geometric OSJA emblem, balanced wordmark, light/dark SVG and PNG variations, multi-size favicons, Apple Touch Icon, and PWA icons.',
        textKm:
          'រចនាឡូហ្គោ OSJA ថ្មីប្រកបដោយសមាមាត្រច្បាស់លាស់ ព្រមទាំងឯកសារ SVG/PNG និងរូបតំណាង favicon/PWA គ្រប់ទំហំ។',
        href: '/about',
        linkLabelEn: 'About OSJA',
        linkLabelKm: 'អំពី OSJA',
      },
      {
        tag: 'improved',
        textEn:
          'Updated homepage positioning, bilingual UI copy, SEO structured data, social preview banners, and repository documentation while keeping all routes, preferences, and bookmarks intact.',
        textKm:
          'ធ្វើបច្ចុប្បន្នភាពខ្លឹមសារទំព័រដើម SEO និងឯកសារគម្រោងទាំងស្រុង ដោយរក្សាទុកទិន្នន័យ និងឧបករណ៍ទាំងអស់ឱ្យនៅដដែល។',
      },
    ],
  },
  {
    version: 'v2.2.0',
    dateEn: 'December 24, 2026',
    dateKm: '២៤ ធ្នូ ២០២៦',
    titleEn: 'Faster Tool Loading & Smooth Browsing',
    titleKm: 'ការផ្ទុកឧបករណ៍លឿនជាងមុន និងរលូន',
    summaryEn:
      'Cut initial tool chunk sizes dramatically, eliminated unnecessary loading spinners, and reduced background network traffic across all 102 tools.',
    summaryKm:
      'កាត់បន្ថយទំហំកូដឧបករណ៍យ៉ាងខ្លាំង លុបបំបាត់ការរង់ចាំមិនចាំបាច់ និងកាត់បន្ថយការផ្ទុកផ្ទៃខាងក្រោយលើឧបករណ៍ទាំង ១០២។',
    items: [
      {
        tag: 'performance',
        textEn:
          'Lazy-loaded heavy libraries (PDF, QR code, and image compression) so tools open immediately and download processing code only when needed.',
        textKm:
          'ផ្ទុកបណ្ណាល័យធំៗ (PDF, QR code និងបង្រួមរូបភាព) តែពេលប្រើប្រាស់ប៉ុណ្ណោះ ដើម្បីឱ្យឧបករណ៍បើកបានភ្លាមៗ។',
        href: '/tools/pdf-merger',
        linkLabelEn: 'Try PDF Merger',
        linkLabelKm: 'សាកល្បង PDF Merger',
      },
      {
        tag: 'performance',
        textEn:
          'Enabled instant server rendering on safe tools and added on-hover/focus preloading for the single tool you point at instead of prefetching all 100+ routes.',
        textKm:
          'បើកដំណើរការបង្ហាញឧបករណ៍ភ្លាមៗ និងផ្ទុកជាមុនតែឧបករណ៍មួយដែលអ្នកចង្អុលទៅ ជំនួសឱ្យការផ្ទុកជាមុនទាំងអស់។',
      },
      {
        tag: 'performance',
        textEn:
          'Lazy-mounted the Ctrl+K search palette, deferred recent-history updates, replaced the heavy hero blur with a lightweight radial glow, and added content-visibility to large tool grids.',
        textKm:
          'ផ្ទុកផ្ទាំងស្វែងរក Ctrl+K តែពេលបើក កែលម្អឥទ្ធិពលផ្ទៃខាងក្រោយ និងបង្កើនល្បឿនរំកិលបញ្ជីឧបករណ៍ធំៗ។',
      },
      {
        tag: 'improved',
        textEn:
          'Replaced spinning loaders with calm layout-matched skeleton placeholders for smoother transitions between tools.',
        textKm:
          'ជំនួសរូបសញ្ញាវិលដោយគ្រោងផ្ទុកស្រាលៗ ដើម្បីឱ្យការប្តូរឧបករណ៍កាន់តែរលូន។',
      },
    ],
  },
  {
    version: 'v2.1.0',
    dateEn: 'December 24, 2026',
    dateKm: '២៤ ធ្នូ ២០២៦',
    titleEn: 'Media Expansion: 102 Tools Across 11 Categories',
    titleKm: 'ពង្រីកឧបករណ៍មេឌៀ៖ ១០២ ឧបករណ៍ ក្នុង ១១ ប្រភេទ',
    summaryEn:
      'Added 42 genuinely functional Audio, Video, Image, and public-URL Media Downloader tools while preserving every existing tool, URL, and brand setting.',
    summaryKm:
      'បន្ថែមឧបករណ៍ពិតប្រាកដចំនួន ៤២ លើផ្នែកសំឡេង វីដេអូ រូបភាព និងទាញយក URL សាធារណៈ ដោយរក្សាទុកឧបករណ៍ចាស់ទាំងអស់។',
    items: [
      {
        tag: 'new',
        textEn:
          '12 Audio Tools: MP3/WAV/M4A/FLAC/OGG converters, compressor, trimmer, merger, volume booster, speed changer, fade in/out, and metadata viewer.',
        textKm:
          'ឧបករណ៍សំឡេង ១២៖ បំលែង MP3/WAV/M4A/FLAC/OGG បង្រួម កាត់ បញ្ចូល បង្កើនសំឡេង ប្តូរល្បឿន និងមើលទិន្នន័យ។',
        href: '/tools?category=audio',
        linkLabelEn: 'Browse Audio Tools',
        linkLabelKm: 'មើលឧបករណ៍សំឡេង',
      },
      {
        tag: 'new',
        textEn:
          '14 Video Tools: MP3 to MP4 creator (with cover image, solid color, and audio visualizer), MP4 to MP3, compressor, converter, trimmer, GIF maker, frame capture, rotator, resizer, muter, merger, speed changer, images to video, and metadata viewer.',
        textKm:
          'ឧបករណ៍វីដេអូ ១៤៖ បង្កើត MP3 ទៅ MP4 (មានរូបភាព ពណ៌ និងក្រាហ្វិកសំឡេង) បង្រួម កាត់ បំលែង GIF បង្វិល ប្តូរទំហំ និងច្រើនទៀត។',
        href: '/tools/mp3-to-mp4',
        linkLabelEn: 'Open MP3 to MP4',
        linkLabelKm: 'បើក MP3 to MP4',
      },
      {
        tag: 'new',
        textEn:
          '11 New Image Tools: HEIC/WebP/PNG/JPG/SVG converters, watermark, collage maker, meme generator, screenshot beautifier, upscaler, and background remover (on-device AI + instant offline color cutout).',
        textKm:
          'ឧបករណ៍រូបភាពថ្មី ១១៖ បំលែង HEIC/WebP/PNG/JPG/SVG ដាក់ watermark ផ្គុំរូបភាព បង្កើត meme កែលម្អ screenshot ពង្រីករូបភាព និងលុបផ្ទៃខាងក្រោយ។',
        href: '/tools/background-remover',
        linkLabelEn: 'Try Background Remover',
        linkLabelKm: 'សាកល្បងលុបផ្ទៃខាងក្រោយ',
      },
      {
        tag: 'new',
        textEn:
          '5 Media Downloader Tools for direct, publicly accessible URLs: image/audio/video downloaders, website image extractor, and media URL inspector with strict public-URL validation.',
        textKm:
          'ឧបករណ៍ទាញយកមេឌៀ ៥ សម្រាប់តំណ URL សាធារណៈផ្ទាល់ រួមជាមួយការត្រួតពិនិត្យសុវត្ថិភាពតំណ។',
        href: '/tools?category=downloader',
        linkLabelEn: 'Browse Downloader Tools',
        linkLabelKm: 'មើលឧបករណ៍ទាញយក',
      },
      {
        tag: 'improved',
        textEn:
          'Added local processing history on the Recent page, quick search suggestions, category counts, bilingual instructions, FAQ structured data, and sitemap updates for all 102 tools.',
        textKm:
          'បន្ថែមប្រវត្តិដំណើរការលើទំព័រថ្មីៗ ការណែនាំស្វែងរក ចំនួនឧបករណ៍តាមប្រភេទ ការណែនាំ និងសំណួរញឹកញាប់ជាពីរភាសា។',
        href: '/recent',
        linkLabelEn: 'View Recent & History',
        linkLabelKm: 'មើលប្រវត្តិ',
      },
      {
        tag: 'fixed',
        textEn:
          'Fixed search input padding on mobile /tools so the magnifying glass icon no longer overlaps placeholder text, and removed a duplicate route folder.',
        textKm:
          'កែតម្រូវគម្លាតប្រអប់ស្វែងរកលើទូរស័ព្ទ និងលុបថតផ្លូវស្ទួនចេញ។',
      },
    ],
  },
  {
    version: 'v2.0.0',
    dateEn: 'December 2026',
    dateKm: 'ធ្នូ ២០២៦',
    titleEn: 'Platform Rebrand & Experience Polish',
    titleKm: 'ការផ្លាស់ប្តូរឈ្មោះ និងកែលម្អបទពិសោធន៍',
    summaryEn:
      'Streamlined the OSJA dark interface, bilingual typography, and direct Facebook contact link.',
    summaryKm:
      'កែលម្អរូបរាងងងឹតរបស់ OSJA ភាសាខ្មែរ/អង់គ្លេស និងតំណទំនាក់ទំនង Facebook។',
    items: [
      {
        tag: 'improved',
        textEn:
          'Refined navigation, metadata, headers, and footer for OSJA with custom brand assets.',
        textKm:
          'ធ្វើបច្ចុប្បន្នភាពម៉ឺនុយ ព័ត៌មានទំព័រ និងបាតទំព័រសម្រាប់ OSJA ជាមួយឡូហ្គោផ្លូវការ។',
      },
      {
        tag: 'improved',
        textEn:
          'Streamlined contact links to a direct Facebook support button in the footer and About page.',
        textKm:
          'រក្សាតំណទំនាក់ទំនង Facebook ផ្ទាល់នៅបាតទំព័រ និងទំព័រអំពី។',
        href: '/about',
        linkLabelEn: 'About OSJA',
        linkLabelKm: 'អំពី OSJA',
      },
    ],
  },
  {
    version: 'v1.0.0',
    dateEn: '2026',
    dateKm: '២០២៦',
    titleEn: 'Initial Platform Launch (60 Tools)',
    titleKm: 'ការដាក់ឱ្យប្រើប្រាស់ដំបូង (៦០ ឧបករណ៍)',
    summaryEn:
      'Launched with 60 browser-based tools across 8 categories, full English and Khmer localization, command palette search, favorites, and recent tools.',
    summaryKm:
      'ដាក់ឱ្យប្រើប្រាស់ឧបករណ៍ ៦០ លើ ៨ ប្រភេទ ជាមួយភាសាអង់គ្លេស និងខ្មែរ ការស្វែងរករហ័ស ឧបករណ៍ចូលចិត្ត និងប្រវត្តិប្រើប្រាស់។',
    items: [
      {
        tag: 'new',
        textEn:
          'Core categories: PDF & Documents (8), Image Tools (8), Text & Writing (7), Developer Tools (9), Calculators (8), Design & Color (5), Social Media (5), and Cambodia & Productivity (10).',
        textKm:
          'ប្រភេទស្នូល៖ PDF និងឯកសារ (៨) រូបភាព (៨) អត្ថបទ (៧) អ្នកអភិវឌ្ឍន៍ (៩) ម៉ាស៊ីនគិតលេខ (៨) រចនា (៥) បណ្តាញសង្គម (៥) និងកម្ពុជា និងផលិតភាព (១០)។',
        href: '/categories',
        linkLabelEn: 'Explore Categories',
        linkLabelKm: 'រុករកប្រភេទ',
      },
      {
        tag: 'new',
        textEn:
          'Added Ctrl+K quick search, local Favorites, Recent tool tracking, customizable USD/KHR reference rate, and privacy-first local storage controls.',
        textKm:
          'បន្ថែមការស្វែងរក Ctrl+K ឧបករណ៍ចូលចិត្ត ប្រវត្តិប្រើប្រាស់ អត្រា USD/KHR និងការគ្រប់គ្រងទិន្នន័យឯកជន។',
      },
    ],
  },
];
