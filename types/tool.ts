export type Locale = 'en' | 'km';

export type ToolCategoryId =
  | 'pdf'
  | 'image'
  | 'text'
  | 'developer'
  | 'calculators'
  | 'design'
  | 'social'
  | 'cambodia';

export type ToolIconName =
  | 'FilePlus2'
  | 'Scissors'
  | 'FileArchive'
  | 'FileImage'
  | 'Images'
  | 'RotateCw'
  | 'FileOutput'
  | 'FileSearch'
  | 'Minimize2'
  | 'Maximize2'
  | 'Crop'
  | 'RefreshCw'
  | 'FlipHorizontal2'
  | 'Pipette'
  | 'Binary'
  | 'AppWindow'
  | 'AlignLeft'
  | 'Type'
  | 'CaseSensitive'
  | 'ArrowLeftRight'
  | 'FilterX'
  | 'GitCompare'
  | 'FileText'
  | 'Braces'
  | 'CheckCircle2'
  | 'Code2'
  | 'FileCode'
  | 'Terminal'
  | 'Lock'
  | 'Link2'
  | 'Fingerprint'
  | 'Regex'
  | 'Percent'
  | 'Calendar'
  | 'CalendarRange'
  | 'Activity'
  | 'GraduationCap'
  | 'Banknote'
  | 'Landmark'
  | 'TrendingUp'
  | 'Palette'
  | 'SwatchBook'
  | 'Blend'
  | 'Layers'
  | 'Contrast'
  | 'UserSquare2'
  | 'Hash'
  | 'MessageSquareText'
  | 'Youtube'
  | 'MonitorPlay'
  | 'DollarSign'
  | 'Languages'
  | 'ShieldCheck'
  | 'Sparkles'
  | 'QrCode'
  | 'KeyRound'
  | 'Gauge'
  | 'Timer'
  | 'Stopwatch'
  | 'Ruler';

export interface ToolDefinition {
  id: string;
  slug: string;
  category: ToolCategoryId;
  icon: ToolIconName;
  nameEn: string;
  nameKm: string;
  descriptionEn: string;
  descriptionKm: string;
  keywords: string[];
  popular?: boolean;
  recentlyAdded?: boolean;
  privacyNoteEn?: string;
  privacyNoteKm?: string;
  relatedIds?: string[];
}

export interface CategoryDefinition {
  id: ToolCategoryId;
  nameEn: string;
  nameKm: string;
  descriptionEn: string;
  descriptionKm: string;
  icon: ToolIconName;
  accent: string;
}

export interface AppSettings {
  locale: Locale;
  defaultUsdToKhr: number;
  reduceMotion: boolean;
  showKhmerSubtitles: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  variant: 'success' | 'error' | 'info';
}
