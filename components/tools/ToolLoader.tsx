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

  // Audio Tools (61-72)
  'mp3-to-wav': dynamic(() => import('./audio/Mp3ToWavTool'), { ssr: false, loading }),
  'wav-to-mp3': dynamic(() => import('./audio/WavToMp3Tool'), { ssr: false, loading }),
  'm4a-to-mp3': dynamic(() => import('./audio/M4aToMp3Tool'), { ssr: false, loading }),
  'flac-to-mp3': dynamic(() => import('./audio/FlacToMp3Tool'), { ssr: false, loading }),
  'ogg-to-mp3': dynamic(() => import('./audio/OggToMp3Tool'), { ssr: false, loading }),
  'audio-compressor': dynamic(() => import('./audio/AudioCompressorTool'), { ssr: false, loading }),
  'audio-trimmer': dynamic(() => import('./audio/AudioTrimmerTool'), { ssr: false, loading }),
  'audio-merger': dynamic(() => import('./audio/AudioMergerTool'), { ssr: false, loading }),
  'audio-volume-booster': dynamic(() => import('./audio/AudioVolumeBoosterTool'), { ssr: false, loading }),
  'audio-speed-changer': dynamic(() => import('./audio/AudioSpeedChangerTool'), { ssr: false, loading }),
  'audio-fade-in-out': dynamic(() => import('./audio/AudioFadeTool'), { ssr: false, loading }),
  'audio-metadata-viewer': dynamic(() => import('./audio/AudioMetadataViewerTool'), { ssr: false, loading }),

  // Video Tools (73-86)
  'mp3-to-mp4': dynamic(() => import('./video/Mp3ToMp4Tool'), { ssr: false, loading }),
  'mp4-to-mp3': dynamic(() => import('./video/Mp4ToMp3Tool'), { ssr: false, loading }),
  'video-compressor': dynamic(() => import('./video/VideoCompressorTool'), { ssr: false, loading }),
  'video-converter': dynamic(() => import('./video/VideoConverterTool'), { ssr: false, loading }),
  'video-trimmer': dynamic(() => import('./video/VideoTrimmerTool'), { ssr: false, loading }),
  'video-to-gif': dynamic(() => import('./video/VideoToGifTool'), { ssr: false, loading }),
  'video-to-images': dynamic(() => import('./video/VideoToImagesTool'), { ssr: false, loading }),
  'video-rotator': dynamic(() => import('./video/VideoRotatorTool'), { ssr: false, loading }),
  'video-resizer': dynamic(() => import('./video/VideoResizerTool'), { ssr: false, loading }),
  'video-muter': dynamic(() => import('./video/VideoMuterTool'), { ssr: false, loading }),
  'video-merger': dynamic(() => import('./video/VideoMergerTool'), { ssr: false, loading }),
  'video-speed-changer': dynamic(() => import('./video/VideoSpeedChangerTool'), { ssr: false, loading }),
  'images-to-video': dynamic(() => import('./video/ImagesToVideoTool'), { ssr: false, loading }),
  'video-metadata-viewer': dynamic(() => import('./video/VideoMetadataViewerTool'), { ssr: false, loading }),

  // Expanded Image Tools (87-97)
  'heic-to-jpg': dynamic(() => import('./image/HeicToJpgTool'), { ssr: false, loading }),
  'webp-to-jpg': dynamic(() => import('./image/WebpToJpgTool'), { ssr: false, loading }),
  'png-to-jpg': dynamic(() => import('./image/PngToJpgTool'), { ssr: false, loading }),
  'jpg-to-png': dynamic(() => import('./image/JpgToPngTool'), { ssr: false, loading }),
  'svg-to-png': dynamic(() => import('./image/SvgToPngTool'), { ssr: false, loading }),
  'image-watermark': dynamic(() => import('./image/ImageWatermarkTool'), { ssr: false, loading }),
  'image-collage-maker': dynamic(() => import('./image/ImageCollageMakerTool'), { ssr: false, loading }),
  'meme-generator': dynamic(() => import('./image/MemeGeneratorTool'), { ssr: false, loading }),
  'screenshot-beautifier': dynamic(() => import('./image/ScreenshotBeautifierTool'), { ssr: false, loading }),
  'background-remover': dynamic(() => import('./image/BackgroundRemoverTool'), { ssr: false, loading }),
  'image-upscaler': dynamic(() => import('./image/ImageUpscalerTool'), { ssr: false, loading }),

  // Media Downloader Tools (98-102)
  'direct-image-downloader': dynamic(() => import('./downloader/DirectImageDownloaderTool'), { ssr: false, loading }),
  'direct-audio-downloader': dynamic(() => import('./downloader/DirectAudioDownloaderTool'), { ssr: false, loading }),
  'direct-video-downloader': dynamic(() => import('./downloader/DirectVideoDownloaderTool'), { ssr: false, loading }),
  'website-image-extractor': dynamic(() => import('./downloader/WebsiteImageExtractorTool'), { ssr: false, loading }),
  'media-url-inspector': dynamic(() => import('./downloader/MediaUrlInspectorTool'), { ssr: false, loading }),
};

export function ToolLoader({ toolId }: { toolId: string }) {
  const Component = TOOL_COMPONENTS[toolId];
  if (!Component) {
    return <p className="text-sm text-[#94A3B8]">Tool component not found.</p>;
  }
  return <Component />;
}
