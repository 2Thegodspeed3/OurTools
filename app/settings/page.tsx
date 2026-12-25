'use client';

import { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { PWAInstallButton } from '@/components/common/PWAInstallButton';

export default function SettingsPage() {
  const { locale, setLocale, settings, updateSettings, clearHistory, resetAllData, t, toast } =
    useApp();
  const [draftRate, setDraftRate] = useState<string | null>(null);
  const rateInput = draftRate ?? String(settings.defaultUsdToKhr);
  const setRateInput = (val: string) => setDraftRate(val);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveRate = () => {
    const parsed = Number(rateInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      toast('Enter a valid positive exchange rate.', 'error');
      return;
    }
    updateSettings({ defaultUsdToKhr: parsed });
    setDraftRate(null);
    toast(t.settings.rateSaved, 'success');
  };

  return (
    <div className="mx-auto max-w-[820px] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-[#F8FAFC]">{t.settings.title}</h1>
      <p className="mt-2 text-sm text-[#94A3B8]">{t.settings.subtitle}</p>

      <div className="mt-8 space-y-5">
        {/* Language */}
        <section className="ot-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">{t.settings.languageTitle}</h2>
              <p className="mt-1 text-sm text-[#94A3B8]">{t.settings.languageDesc}</p>
            </div>
            <div className="inline-flex shrink-0 gap-1 rounded-lg border border-white/[0.08] bg-[#12131A] p-1">
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  locale === 'en' ? 'bg-[#8B5CF6] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLocale('km')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  locale === 'km' ? 'bg-[#8B5CF6] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                ខ្មែរ
              </button>
            </div>
          </div>
        </section>

        {/* Install App (PWA) */}
        <section className="ot-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">
                {locale === 'km' ? 'ដំឡើងកម្មវិធីលើទូរស័ព្ទ' : 'Install as App (Android & iOS)'}
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {locale === 'km'
                  ? 'បន្ថែម Toolio ទៅអេក្រង់ដើម ដើម្បីបើកប្រើពេញអេក្រង់ដូចកម្មវិធីពិត។'
                  : 'Install Toolio on your home screen for a full-screen app experience with fast launch.'}
              </p>
            </div>
            <PWAInstallButton variant="card" className="shrink-0" />
          </div>
        </section>

        {/* Khmer subtitles toggle */}
        <section className="ot-card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">{t.settings.khmerSubTitle}</h2>
              <p className="mt-1 text-sm text-[#94A3B8]">{t.settings.khmerSubDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showKhmerSubtitles}
              onClick={() => updateSettings({ showKhmerSubtitles: !settings.showKhmerSubtitles })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                settings.showKhmerSubtitles ? 'bg-[#8B5CF6]' : 'bg-[#2B2E3E]'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                  settings.showKhmerSubtitles ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Default USD/KHR rate */}
        <section className="ot-card p-6">
          <h2 className="text-base font-semibold text-[#F8FAFC]">{t.settings.rateTitle}</h2>
          <p className="mt-1 text-sm text-[#94A3B8]">{t.settings.rateDesc}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label htmlFor="default-khr-rate" className="text-sm text-[#CBD5E1]">
              1 USD =
            </label>
            <input
              id="default-khr-rate"
              type="number"
              min="1"
              step="any"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              className="ot-input w-36 font-mono tabular-nums"
            />
            <span className="text-sm text-[#94A3B8]">KHR</span>
            <button type="button" onClick={handleSaveRate} className="ot-btn-primary">
              {t.settings.saveRate}
            </button>
          </div>
        </section>

        {/* History */}
        <section className="ot-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">{t.settings.historyTitle}</h2>
              <p className="mt-1 text-sm text-[#94A3B8]">{t.settings.historyDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearHistory();
                toast(t.settings.historyCleared, 'success');
              }}
              className="ot-btn-secondary inline-flex shrink-0 items-center gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t.settings.clearHistoryBtn}</span>
            </button>
          </div>
        </section>

        {/* Reset all */}
        <section className="ot-card border-rose-500/20 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">{t.settings.resetAllBtn}</h2>
              <p className="mt-1 text-sm text-[#94A3B8]">{t.settings.resetAllDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  window.setTimeout(() => setConfirmReset(false), 4000);
                  return;
                }
                resetAllData();
                setConfirmReset(false);
                toast(t.settings.allCleared, 'info');
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{confirmReset ? t.settings.confirmReset : t.settings.resetAllBtn}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
