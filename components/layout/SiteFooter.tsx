'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { CATEGORIES, getCategoryName } from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';

const CREATOR_FACEBOOK_URL = 'https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr';

export function SiteFooter() {
  const { locale, setLocale, t } = useApp();

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#0D0E13]">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[#F8FAFC]"
            >
              <Image
                src="/assets/aistudio/ourtools-avatar-256_c706e171.png"
                alt="Toolio logo"
                width={30}
                height={30}
                referrerPolicy="no-referrer"
                className="h-[30px] w-[30px] shrink-0 rounded-lg object-cover ring-1 ring-white/10"
              />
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

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#F8FAFC]">{t.footer.categories}</h3>
            <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1.5 text-sm text-[#94A3B8] sm:grid-cols-2">
              {CATEGORIES.map((cat) => (
                <li key={cat.id} className="min-w-0">
                  <Link
                    href={`/tools?category=${cat.id}`}
                    className="break-words hover:text-[#F8FAFC] transition-colors"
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
              <li><Link href="/changelog" className="hover:text-[#F8FAFC] transition-colors">{t.nav.changelog}</Link></li>
              <li><Link href="/privacy" className="hover:text-[#F8FAFC] transition-colors">{t.nav.privacy}</Link></li>
              <li><Link href="/settings" className="hover:text-[#F8FAFC] transition-colors">{t.nav.settings}</Link></li>
              <li>
                <a
                  href={CREATOR_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#38BDF8] hover:underline transition-colors"
                >
                  <span>{t.footer.contactFacebook}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[#64748B]">{t.footer.rights}</p>
          <a
            href={CREATOR_FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#38BDF8] hover:underline transition-colors"
          >
            <span>{t.footer.contactFacebook}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
