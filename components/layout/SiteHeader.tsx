'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '@/components/providers/AppProvider';
import { PWAInstallButton } from '@/components/common/PWAInstallButton';

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, setLocale, t, setCommandOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: '/tools', label: t.nav.allTools },
    { href: '/categories', label: t.nav.categories },
    { href: '/favorites', label: t.nav.favorites },
    { href: '/recent', label: t.nav.recent },
    { href: '/settings', label: t.nav.settings },
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-white/[0.08] bg-[#101116]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:gap-4 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap"
        >
          <Image
            src="/assets/aistudio/ourtools-avatar-256_c706e171.png"
            alt="Toolio logo"
            width={30}
            height={30}
            priority
            referrerPolicy="no-referrer"
            className="h-[30px] w-[30px] shrink-0 rounded-lg object-cover ring-1 ring-white/10"
          />
          <span>{t.brand}</span>
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden min-w-0 items-center gap-4 lg:flex xl:gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? 'text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Compact search + language toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label={t.nav.searchShortcut}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.09] bg-[#191A23] px-3 text-xs font-medium text-[#94A3B8] transition-colors hover:border-white/20 hover:text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.nav.searchShortcut}</span>
            <kbd className="hidden rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8] lg:inline">
              Ctrl K
            </kbd>
          </button>

          <PWAInstallButton variant="compact" className="hidden xl:inline-flex" />

          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'km' : 'en')}
            aria-label={locale === 'en' ? 'Switch language to Khmer' : 'Switch language to English'}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-white/[0.09] bg-[#191A23] px-3 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#8B5CF6]/60 hover:bg-[#222431] whitespace-nowrap shrink-0"
          >
            {locale === 'en' ? 'ខ្មែរ' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.09] bg-[#191A23] text-[#F8FAFC] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="border-b border-white/[0.08] bg-[#101116] px-4 py-3 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? 'bg-[#191A23] text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/[0.06] px-3 pt-2.5 text-xs text-[#94A3B8]">
                <Link href="/about" onClick={() => setMobileOpen(false)} className="hover:text-[#F8FAFC]">
                  {t.nav.about}
                </Link>
                <Link href="/changelog" onClick={() => setMobileOpen(false)} className="hover:text-[#F8FAFC]">
                  {t.nav.changelog}
                </Link>
                <Link href="/privacy" onClick={() => setMobileOpen(false)} className="hover:text-[#F8FAFC]">
                  {t.nav.privacy}
                </Link>
              </div>
              <PWAInstallButton variant="card" className="mt-2 w-full justify-center" />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
