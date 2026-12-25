'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '@/components/providers/AppProvider';
import { PWAInstallButton } from '@/components/common/PWAInstallButton';
import { BrandLogo } from '@/components/common/BrandLogo';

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
    <header className="sticky top-0 z-50 h-16 border-b border-[#262230] bg-[#050507]/82 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Brand mark & metallic wordmark */}
        <Link
          href="/"
          className="group inline-flex shrink-0 items-center gap-2.5 text-[15px] font-bold tracking-tight whitespace-nowrap"
        >
          <BrandLogo
            size={32}
            priority
            className="transition-transform duration-200 group-hover:scale-105 group-hover:ring-[#A78BFA]/45"
          />
          <span className="ot-metallic-text">{t.brand}</span>
        </Link>

        {/* Zone 2: Single-line navigation links */}
        <nav aria-label="Primary" className="hidden min-w-0 items-center gap-5 lg:flex xl:gap-7">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors duration-150 ${
                  active ? 'text-[#F5F5F7]' : 'text-[#92909F] hover:text-[#E5E7F2]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] shadow-[0_0_10px_rgba(139,92,246,0.7)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Search, install & language switch */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label={t.nav.searchShortcut}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#262230] bg-[#111018] px-3 text-xs font-medium text-[#92909F] transition-all duration-150 hover:border-[#8B5CF6]/45 hover:bg-[#171522] hover:text-[#F5F5F7] whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span className="hidden sm:inline">{t.nav.searchShortcut}</span>
            <kbd className="hidden rounded border border-[#262230] bg-[#0B0A10] px-1.5 py-0.5 font-mono text-[10px] text-[#92909F] lg:inline">
              Ctrl K
            </kbd>
          </button>

          <PWAInstallButton variant="compact" className="hidden xl:inline-flex" />

          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'km' : 'en')}
            aria-label={locale === 'en' ? 'Switch language to Khmer' : 'Switch language to English'}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#262230] bg-[#111018] px-3 text-xs font-semibold text-[#E5E7F2] transition-all duration-150 hover:border-[#8B5CF6]/55 hover:bg-[#171522] hover:text-[#F5F5F7] whitespace-nowrap shrink-0"
          >
            {locale === 'en' ? 'ខ្មែរ' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#262230] bg-[#111018] text-[#E5E7F2] transition-colors hover:border-[#8B5CF6]/45 hover:text-[#F5F5F7] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-[#262230] bg-[#0B0A10]/95 px-4 py-3 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? 'border border-[#8B5CF6]/30 bg-[#171522] text-[#F5F5F7]'
                      : 'border border-transparent text-[#92909F] hover:bg-[#111018] hover:text-[#E5E7F2]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#262230] px-3 pt-3 text-xs text-[#92909F]">
                <Link href="/about" onClick={() => setMobileOpen(false)} className="hover:text-[#F5F5F7]">
                  {t.nav.about}
                </Link>
                <Link href="/changelog" onClick={() => setMobileOpen(false)} className="hover:text-[#F5F5F7]">
                  {t.nav.changelog}
                </Link>
                <Link href="/privacy" onClick={() => setMobileOpen(false)} className="hover:text-[#F5F5F7]">
                  {t.nav.privacy}
                </Link>
              </div>
              <PWAInstallButton variant="card" className="mt-2.5 w-full justify-center" />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
