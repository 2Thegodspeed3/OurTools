'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

function LoadingSkeleton() {
  return (
    <div
      className="min-h-[220px] space-y-4 animate-pulse"
      aria-busy="true"
      aria-label="Loading tool"
    >
      <div className="h-28 w-full rounded-xl bg-white/[0.04]" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-10 rounded-lg bg-white/[0.04]" />
        <div className="h-10 rounded-lg bg-white/[0.04]" />
      </div>
      <div className="flex gap-2">
        <div className="h-9 w-28 rounded-lg bg-white/[0.05]" />
        <div className="h-9 w-20 rounded-lg bg-white/[0.03]" />
      </div>
    </div>
  );
}

const loading = () => <LoadingSkeleton />;

type ToolModule = { default: ComponentType };
type ToolImportFn = () => Promise<ToolModule>;

const TOOL_IMPORTS: Record<string, ToolImportFn> = {
  // PDF & Documents (1-8)
  'pdf-merger': () => import('./pdf/PdfMergerTool'),
  'pdf-splitter': () => import('./pdf/PdfSplitterTool'),
  'pdf-compressor': () => import('./pdf/PdfCompressorTool'),
  'pdf-to-images': () => import('./pdf/PdfToImagesTool'),
  'images-to-pdf': () => import('./pdf/ImagesToPdfTool'),
  'pdf-page-rotator': () => import('./pdf/PdfPageRotatorTool'),
  'pdf-page-extractor': () => import('./pdf/PdfPageExtractorTool'),
  'pdf-metadata-viewer': () => import('./pdf/PdfMetadataViewerTool'),

  // Image Tools (9-16)
  'image-compressor': () => import('./image/ImageCompressorTool'),
  'image-resizer': () => import('./image/ImageResizerTool'),
  'image-cropper': () => import('./image/ImageCropperTool'),
  'image-format-converter': () => import('./image/ImageFormatConverterTool'),
  'image-rotator': () => import('./image/ImageRotatorTool'),
  'image-color-picker': () => import('./image/ImageColorPickerTool'),
  'image-to-base64': () => import('./image/ImageToBase64Tool'),
  'favicon-generator': () => import('./image/FaviconGeneratorTool'),

  // Text & Writing (17-23)
  'word-counter': () => import('./text/WordCounterTool'),
  'character-counter': () => import('./text/CharacterCounterTool'),
  'case-converter': () => import('./text/CaseConverterTool'),
  'text-reverser': () => import('./text/TextReverserTool'),
  'duplicate-line-remover': () => import('./text/DuplicateLineRemoverTool'),
  'text-diff-checker': () => import('./text/TextDiffCheckerTool'),
  'lorem-ipsum-generator': () => import('./text/LoremIpsumGeneratorTool'),

  // Developer Tools (24-32)
  'json-formatter': () => import('./developer/JsonFormatterTool'),
  'json-validator': () => import('./developer/JsonValidatorTool'),
  'html-formatter': () => import('./developer/HtmlFormatterTool'),
  'css-minifier': () => import('./developer/CssMinifierTool'),
  'js-minifier': () => import('./developer/JsMinifierTool'),
  'base64-encoder-decoder': () => import('./developer/Base64Tool'),
  'url-encoder-decoder': () => import('./developer/UrlEncoderTool'),
  'uuid-generator': () => import('./developer/UuidGeneratorTool'),
  'regex-tester': () => import('./developer/RegexTesterTool'),

  // Calculators (33-40)
  'percentage-calculator': () => import('./calculators/PercentageCalculatorTool'),
  'age-calculator': () => import('./calculators/AgeCalculatorTool'),
  'date-difference-calculator': () => import('./calculators/DateDifferenceCalculatorTool'),
  'bmi-calculator': () => import('./calculators/BmiCalculatorTool'),
  'gpa-calculator': () => import('./calculators/GpaCalculatorTool'),
  'currency-calculator': () => import('./calculators/CurrencyCalculatorTool'),
  'loan-calculator': () => import('./calculators/LoanCalculatorTool'),
  'profit-margin-calculator': () => import('./calculators/ProfitMarginCalculatorTool'),

  // Design & Color (41-45)
  'color-picker': () => import('./design/ColorPickerTool'),
  'hex-rgb-hsl-converter': () => import('./design/HexRgbHslConverterTool'),
  'gradient-generator': () => import('./design/GradientGeneratorTool'),
  'color-palette-generator': () => import('./design/ColorPaletteGeneratorTool'),
  'contrast-checker': () => import('./design/ContrastCheckerTool'),

  // Social Media (46-50)
  'bio-generator': () => import('./social/BioGeneratorTool'),
  'hashtag-generator': () => import('./social/HashtagGeneratorTool'),
  'caption-formatter': () => import('./social/CaptionFormatterTool'),
  'youtube-title-generator': () => import('./social/YoutubeTitleGeneratorTool'),
  'thumbnail-dimension-guide': () => import('./social/ThumbnailDimensionGuideTool'),

  // Cambodia & Productivity (51-60)
  'usd-khr-converter': () => import('./cambodia/UsdKhrConverterTool'),
  'khmer-text-counter': () => import('./cambodia/KhmerTextCounterTool'),
  'khmer-unicode-checker': () => import('./cambodia/KhmerUnicodeCheckerTool'),
  'romanized-khmer-cleaner': () => import('./cambodia/RomanizedKhmerCleanerTool'),
  'qr-generator': () => import('./cambodia/QrGeneratorTool'),
  'password-generator': () => import('./cambodia/PasswordGeneratorTool'),
  'password-strength-checker': () => import('./cambodia/PasswordStrengthCheckerTool'),
  'pomodoro-timer': () => import('./cambodia/PomodoroTimerTool'),
  'stopwatch': () => import('./cambodia/StopwatchTool'),
  'unit-converter': () => import('./cambodia/UnitConverterTool'),

  // Audio Tools (61-72)
  'mp3-to-wav': () => import('./audio/Mp3ToWavTool'),
  'wav-to-mp3': () => import('./audio/WavToMp3Tool'),
  'm4a-to-mp3': () => import('./audio/M4aToMp3Tool'),
  'flac-to-mp3': () => import('./audio/FlacToMp3Tool'),
  'ogg-to-mp3': () => import('./audio/OggToMp3Tool'),
  'audio-compressor': () => import('./audio/AudioCompressorTool'),
  'audio-trimmer': () => import('./audio/AudioTrimmerTool'),
  'audio-merger': () => import('./audio/AudioMergerTool'),
  'audio-volume-booster': () => import('./audio/AudioVolumeBoosterTool'),
  'audio-speed-changer': () => import('./audio/AudioSpeedChangerTool'),
  'audio-fade-in-out': () => import('./audio/AudioFadeTool'),
  'audio-metadata-viewer': () => import('./audio/AudioMetadataViewerTool'),

  // Video Tools (73-86)
  'mp3-to-mp4': () => import('./video/Mp3ToMp4Tool'),
  'mp4-to-mp3': () => import('./video/Mp4ToMp3Tool'),
  'video-compressor': () => import('./video/VideoCompressorTool'),
  'video-converter': () => import('./video/VideoConverterTool'),
  'video-trimmer': () => import('./video/VideoTrimmerTool'),
  'video-to-gif': () => import('./video/VideoToGifTool'),
  'video-to-images': () => import('./video/VideoToImagesTool'),
  'video-rotator': () => import('./video/VideoRotatorTool'),
  'video-resizer': () => import('./video/VideoResizerTool'),
  'video-muter': () => import('./video/VideoMuterTool'),
  'video-merger': () => import('./video/VideoMergerTool'),
  'video-speed-changer': () => import('./video/VideoSpeedChangerTool'),
  'images-to-video': () => import('./video/ImagesToVideoTool'),
  'video-metadata-viewer': () => import('./video/VideoMetadataViewerTool'),

  // Expanded Image Tools (87-97)
  'heic-to-jpg': () => import('./image/HeicToJpgTool'),
  'webp-to-jpg': () => import('./image/WebpToJpgTool'),
  'png-to-jpg': () => import('./image/PngToJpgTool'),
  'jpg-to-png': () => import('./image/JpgToPngTool'),
  'svg-to-png': () => import('./image/SvgToPngTool'),
  'image-watermark': () => import('./image/ImageWatermarkTool'),
  'image-collage-maker': () => import('./image/ImageCollageMakerTool'),
  'meme-generator': () => import('./image/MemeGeneratorTool'),
  'screenshot-beautifier': () => import('./image/ScreenshotBeautifierTool'),
  'background-remover': () => import('./image/BackgroundRemoverTool'),
  'image-upscaler': () => import('./image/ImageUpscalerTool'),

  // Media Downloader Tools (98-102)
  'direct-image-downloader': () => import('./downloader/DirectImageDownloaderTool'),
  'direct-audio-downloader': () => import('./downloader/DirectAudioDownloaderTool'),
  'direct-video-downloader': () => import('./downloader/DirectVideoDownloaderTool'),
  'website-image-extractor': () => import('./downloader/WebsiteImageExtractorTool'),
  'media-url-inspector': () => import('./downloader/MediaUrlInspectorTool'),
};

const CLIENT_ONLY_TOOLS = new Set([
  'uuid-generator',
  'age-calculator',
  'date-difference-calculator',
  'password-generator',
  'pomodoro-timer',
  'stopwatch',
]);

const TOOL_COMPONENTS: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(TOOL_IMPORTS).map(([id, loader]) => [
    id,
    dynamic(loader, { ssr: !CLIENT_ONLY_TOOLS.has(id), loading }),
  ])
);

const preloadedTools = new Set<string>();

export function preloadTool(toolId: string): void {
  if (preloadedTools.has(toolId)) return;
  const loader = TOOL_IMPORTS[toolId];
  if (!loader) return;
  preloadedTools.add(toolId);
  void loader().catch(() => {
    preloadedTools.delete(toolId);
  });
}

export function ToolLoader({ toolId }: { toolId: string }) {
  const Component = TOOL_COMPONENTS[toolId];
  if (!Component) {
    return <p className="text-sm text-[#94A3B8]">Tool component not found.</p>;
  }
  return <Component />;
}
