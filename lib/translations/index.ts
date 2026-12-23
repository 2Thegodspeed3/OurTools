import type { Locale } from '@/types/tool';
import { en, type TranslationDict } from './en';
import { km } from './km';

export type { TranslationDict };

export function getTranslations(locale: Locale): TranslationDict {
  return locale === 'km' ? km : en;
}
