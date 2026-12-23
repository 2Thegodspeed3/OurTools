'use client';

import Link from 'next/link';
import { Wrench } from 'lucide-react';
import { CATEGORIES, getCategoryName } from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';

export function SiteFooter() {
  const { locale, setLocale, t } = useApp();

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#0D0E13]">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[#F8FAFC]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#8B5CF6] text-white">
                <Wrench className="h-4 w-4" />
              </span>
              <span>{t.brand}</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">{t.footer.description}</p>
            <div className="mt-4 inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#191A23] p-1">
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  locale === 'en' ? 'bg-[#8B5CF6] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLocale('km')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  locale === 'km' ? 'bg-[#8B5CF6] text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                ខ្មែរ
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">{t.footer.product}</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#94A3B8]">
              <li><Link href="/tools" className="hover:text-[#F8FAFC] transition-colors">{t.nav.allTools}</Link></li>
              <li><Link href="/categories" className="hover:text-[#F8FAFC] transition-colors">{t.nav.categories}</Link></li>
              <li><Link href="/favorites" className="hover:text-[#F8FAFC] transition-colors">{t.nav.favorites}</Link></li>
              <li><Link href="/recent" className="hover:text-[#F8FAFC] transition-colors">{t.nav.recent}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">{t.footer.categories}</h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-[#94A3B8]">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/tools?category=${cat.id}`}
                    className="hover:text-[#F8FAFC] transition-colors"
                  >
                    {getCategoryName(cat, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">{t.footer.legal}</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#94A3B8]">
              <li><Link href="/about" className="hover:text-[#F8FAFC] transition-colors">{t.nav.about}</Link></li>
              <li><Link href="/privacy" className="hover:text-[#F8FAFC] transition-colors">{t.nav.privacy}</Link></li>
              <li><Link href="/settings" className="hover:text-[#F8FAFC] transition-colors">{t.nav.settings}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/[0.06] pt-6 text-xs text-[#64748B]">
          {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}
