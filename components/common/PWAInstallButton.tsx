'use client';

import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { usePWAInstall } from './usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
  className?: string;
}

export function PWAInstallButton({ variant = 'compact', className = '' }: PWAInstallButtonProps) {
  const { locale } = useApp();
  const isKm = locale === 'km';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
      return;
    }
    setShowGuide(true);
  };

  // In compact header/footer spots, show only when browser supports direct prompt or on iOS
  if (variant === 'compact' && !isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'card'
            ? `ot-btn-primary inline-flex items-center gap-2 ${className}`
            : `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#8B5CF6]/45 bg-[#8B5CF6]/15 px-3 text-xs font-semibold text-[#F5F5F7] whitespace-nowrap transition-all hover:bg-[#8B5CF6]/25 ${className}`
        }
      >
        <Download className="h-3.5 w-3.5" />
        <span>
          {isInstallable
            ? isKm
              ? 'ដំឡើងកម្មវិធី'
              : 'Install App'
            : isIOS
              ? isKm
                ? 'ដំឡើងលើ iOS'
                : 'Install on iOS'
              : isKm
                ? 'របៀបដំឡើងលើទូរស័ព្ទ'
                : 'Install Guide'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={isKm ? 'ដំឡើង Toolio' : 'Install Toolio'}
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#262230] bg-[#111018]/95 p-5 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-semibold text-[#F5F5F7]">
                {isIOS
                  ? isKm
                    ? 'ដំឡើង Toolio លើ iPhone / iPad'
                    : 'Install Toolio on iPhone / iPad'
                  : isKm
                    ? 'ដំឡើង Toolio លើ Android / Desktop'
                    : 'Install Toolio on Android / Desktop'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-[#92909F] transition-colors hover:bg-[#171522] hover:text-[#F5F5F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[#E5E7F2]/90">
                <li>
                  1.{' '}
                  {isKm ? 'ចុចប៊ូតុង ' : 'Tap the '}
                  <span className="inline-flex items-center gap-1 font-semibold text-[#F5F5F7]">
                    <Share className="h-3.5 w-3.5 text-[#A78BFA]" />
                    {isKm ? 'Share' : 'Share'}
                  </span>
                  {isKm ? ' នៅលើ Safari។' : ' button in Safari.'}
                </li>
                <li>
                  2.{' '}
                  {isKm
                    ? 'អូសចុះក្រោម ហើយជ្រើសរើស Add to Home Screen។'
                    : 'Scroll down and tap Add to Home Screen.'}
                </li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[#E5E7F2]/90">
                <li>
                  1.{' '}
                  {isKm
                    ? 'បើកគេហទំព័រនេះនៅក្នុង Chrome ឬ Edge។'
                    : 'Open this site in Chrome or Edge.'}
                </li>
                <li>
                  2.{' '}
                  {isKm
                    ? 'ចុចម៉ឺនុយ (⋮) → Install app ឬ Add to Home screen។'
                    : 'Tap the browser menu (⋮) → Install app or Add to Home screen.'}
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="ot-btn-secondary mt-5 w-full"
            >
              {isKm ? 'បិទ' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
