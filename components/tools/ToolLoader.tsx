'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { Loader2 } from 'lucide-react';

function LoadingSkeleton() {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-[#94A3B8]">
      <Loader2 className="h-5 w-5 animate-spin text-[#8B5CF6]" />
      <span>Loading tool…</span>
    </div>
  );
}

const loading = () => <LoadingSkeleton />;

const TOOL_COMPONENTS: Record<string, ComponentType> = {
  // PDF & Documents (1-8)
  'pdf-merger': dynamic(() => import('./pdf/PdfMergerTool'), { ssr: false, loading }),
  'pdf-splitter': dynamic(() => import('./pdf/PdfSplitterTool'), { ssr: false, loading }),
  'pdf-compressor': dynamic(() => import('./pdf/PdfCompressorTool'), { ssr: false, loading }),
  'pdf-to-images': dynamic(() => import('./pdf/PdfToImagesTool'), { ssr: false, loading }),
  'images-to-pdf': dynamic(() => import('./pdf/ImagesToPdfTool'), { ssr: false, loading }),
  'pdf-page-rotator': dynamic(() => import('./pdf/PdfPageRotatorTool'), { ssr: false, loading }),
  'pdf-page-extractor': dynamic(() => import('./pdf/PdfPageExtractorTool'), { ssr: false, loading }),
  'pdf-metadata-viewer': dynamic(() => import('./pdf/PdfMetadataViewerTool'), { ssr: false, loading }),

  // Image Tools (9-16)
  'image-compressor': dynamic(() => import('./image/ImageCompressorTool'), { ssr: false, loading }),
  'image-resizer': dynamic(() => import('./image/ImageResizerTool'), { ssr: false, loading }),
  'image-cropper': dynamic(() => import('./image/ImageCropperTool'), { ssr: false, loading }),
  'image-format-converter': dynamic(() => import('./image/ImageFormatConverterTool'), { ssr: false, loading }),
  'image-rotator': dynamic(() => import('./image/ImageRotatorTool'), { ssr: false, loading }),
  'image-color-picker': dynamic(() => import('./image/ImageColorPickerTool'), { ssr: false, loading }),
  'image-to-base64': dynamic(() => import('./image/ImageToBase64Tool'), { ssr: false, loading }),
  'favicon-generator': dynamic(() => import('./image/FaviconGeneratorTool'), { ssr: false, loading }),

  // Text & Writing (17-23)
  'word-counter': dynamic(() => import('./text/WordCounterTool'), { loading }),
  'character-counter': dynamic(() => import('./text/CharacterCounterTool'), { loading }),
  'case-converter': dynamic(() => import('./text/CaseConverterTool'), { loading }),
  'text-reverser': dynamic(() => import('./text/TextReverserTool'), { loading }),
  'duplicate-line-remover': dynamic(() => import('./text/DuplicateLineRemoverTool'), { loading }),
  'text-diff-checker': dynamic(() => import('./text/TextDiffCheckerTool'), { loading }),
  'lorem-ipsum-generator': dynamic(() => import('./text/LoremIpsumGeneratorTool'), { loading }),

  // Developer Tools (24-32)
  'json-formatter': dynamic(() => import('./developer/JsonFormatterTool'), { loading }),
  'json-validator': dynamic(() => import('./developer/JsonValidatorTool'), { loading }),
  'html-formatter': dynamic(() => import('./developer/HtmlFormatterTool'), { ssr: false, loading }),
  'css-minifier': dynamic(() => import('./developer/CssMinifierTool'), { loading }),
  'js-minifier': dynamic(() => import('./developer/JsMinifierTool'), { ssr: false, loading }),
  'base64-encoder-decoder': dynamic(() => import('./developer/Base64Tool'), { loading }),
  'url-encoder-decoder': dynamic(() => import('./developer/UrlEncoderTool'), { loading }),
  'uuid-generator': dynamic(() => import('./developer/UuidGeneratorTool'), { ssr: false, loading }),
  'regex-tester': dynamic(() => import('./developer/RegexTesterTool'), { loading }),

  // Calculators (33-40)
  'percentage-calculator': dynamic(() => import('./calculators/PercentageCalculatorTool'), { loading }),
  'age-calculator': dynamic(() => import('./calculators/AgeCalculatorTool'), { ssr: false, loading }),
  'date-difference-calculator': dynamic(() => import('./calculators/DateDifferenceCalculatorTool'), { loading }),
  'bmi-calculator': dynamic(() => import('./calculators/BmiCalculatorTool'), { loading }),
  'gpa-calculator': dynamic(() => import('./calculators/GpaCalculatorTool'), { loading }),
  'currency-calculator': dynamic(() => import('./calculators/CurrencyCalculatorTool'), { loading }),
  'loan-calculator': dynamic(() => import('./calculators/LoanCalculatorTool'), { loading }),
  'profit-margin-calculator': dynamic(() => import('./calculators/ProfitMarginCalculatorTool'), { loading }),

  // Design & Color (41-45)
  'color-picker': dynamic(() => import('./design/ColorPickerTool'), { loading }),
  'hex-rgb-hsl-converter': dynamic(() => import('./design/HexRgbHslConverterTool'), { loading }),
  'gradient-generator': dynamic(() => import('./design/GradientGeneratorTool'), { loading }),
  'color-palette-generator': dynamic(() => import('./design/ColorPaletteGeneratorTool'), { loading }),
  'contrast-checker': dynamic(() => import('./design/ContrastCheckerTool'), { loading }),

  // Social Media (46-50)
  'bio-generator': dynamic(() => import('./social/BioGeneratorTool'), { loading }),
  'hashtag-generator': dynamic(() => import('./social/HashtagGeneratorTool'), { loading }),
  'caption-formatter': dynamic(() => import('./social/CaptionFormatterTool'), { loading }),
  'youtube-title-generator': dynamic(() => import('./social/YoutubeTitleGeneratorTool'), { loading }),
  'thumbnail-dimension-guide': dynamic(() => import('./social/ThumbnailDimensionGuideTool'), { ssr: false, loading }),

  // Cambodia & Productivity (51-60)
  'usd-khr-converter': dynamic(() => import('./cambodia/UsdKhrConverterTool'), { loading }),
  'khmer-text-counter': dynamic(() => import('./cambodia/KhmerTextCounterTool'), { loading }),
  'khmer-unicode-checker': dynamic(() => import('./cambodia/KhmerUnicodeCheckerTool'), { loading }),
  'romanized-khmer-cleaner': dynamic(() => import('./cambodia/RomanizedKhmerCleanerTool'), { loading }),
  'qr-generator': dynamic(() => import('./cambodia/QrGeneratorTool'), { ssr: false, loading }),
  'password-generator': dynamic(() => import('./cambodia/PasswordGeneratorTool'), { ssr: false, loading }),
  'password-strength-checker': dynamic(() => import('./cambodia/PasswordStrengthCheckerTool'), { loading }),
  'pomodoro-timer': dynamic(() => import('./cambodia/PomodoroTimerTool'), { ssr: false, loading }),
  'stopwatch': dynamic(() => import('./cambodia/StopwatchTool'), { ssr: false, loading }),
  'unit-converter': dynamic(() => import('./cambodia/UnitConverterTool'), { loading }),
};

export function ToolLoader({ toolId }: { toolId: string }) {
  const Component = TOOL_COMPONENTS[toolId];
  if (!Component) {
    return <p className="text-sm text-[#94A3B8]">Tool component not found.</p>;
  }
  return <Component />;
}
