'use client';

import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { CATEGORIES, getCategoryName } from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { BrandLogo } from '@/components/common/BrandLogo';

const CREATOR_FACEBOOK_URL = 'https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr';

export function SiteFooter() {
  const { locale, setLocale, t } = useApp();

  return (
    <footer className="relative mt-24 border-t border-[#262230] bg-[#0B0A10]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/45 to-transparent"
      />
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 text-base font-bold tracking-tight"
            >
              <BrandLogo
                size={32}
                className="transition-transform duration-200 group-hover:scale-105 group-hover:ring-[#A78BFA]/45"
              />
              <span className="ot-metallic-text">{t.brand}</span>
            </Link>
            <p className="mt-3.5 text-sm leading-relaxed text-[#92909F]">{t.footer.description}</p>
            <div className="mt-5 inline-flex items-center gap-1 rounded-lg border border-[#262230] bg-[#111018] p-1">
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  locale === 'en'
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6D3EF0] text-white shadow-sm'
                    : 'text-[#92909F] hover:text-[#F5F5F7]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLocale('km')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  locale === 'km'
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6D3EF0] text-white shadow-sm'
                    : 'text-[#92909F] hover:text-[#F5F5F7]'
                }`}
              >
                ខ្មែរ
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#E5E7F2]">{t.footer.product}</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#92909F]">
              <li><Link href="/tools" className="transition-colors hover:text-[#F5F5F7]">{t.nav.allTools}</Link></li>
              <li><Link href="/categories" className="transition-colors hover:text-[#F5F5F7]">{t.nav.categories}</Link></li>
              <li><Link href="/favorites" className="transition-colors hover:text-[#F5F5F7]">{t.nav.favorites}</Link></li>
              <li><Link href="/recent" className="transition-colors hover:text-[#F5F5F7]">{t.nav.recent}</Link></li>
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#E5E7F2]">{t.footer.categories}</h3>
            <ul className="mt-3.5 grid grid-cols-1 gap-x-4 gap-y-2 text-sm text-[#92909F] sm:grid-cols-2">
              {CATEGORIES.map((cat) => (
                <li key={cat.id} className="min-w-0">
                  <Link
                    href={`/tools?category=${cat.id}`}
                    className="break-words transition-colors hover:text-[#F5F5F7]"
                  >
                    {getCategoryName(cat, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#E5E7F2]">{t.footer.legal}</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#92909F]">
              <li><Link href="/about" className="transition-colors hover:text-[#F5F5F7]">{t.nav.about}</Link></li>
              <li><Link href="/changelog" className="transition-colors hover:text-[#F5F5F7]">{t.nav.changelog}</Link></li>
              <li><Link href="/privacy" className="transition-colors hover:text-[#F5F5F7]">{t.nav.privacy}</Link></li>
              <li><Link href="/settings" className="transition-colors hover:text-[#F5F5F7]">{t.nav.settings}</Link></li>
              <li>
                <a
                  href={CREATOR_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#A78BFA] transition-colors hover:text-[#E5E7F2]"
                >
                  <span>{t.footer.contactFacebook}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#262230] pt-6 text-xs text-[#92909F] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[#6F6C7D]">{t.footer.rights}</p>
          <a
            href={CREATOR_FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#A78BFA] transition-colors hover:text-[#E5E7F2]"
          >
            <span>{t.footer.contactFacebook}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
