'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from '@/components/providers/AppProvider';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ToastContainer } from '@/components/common/ToastContainer';
import { PWARegistrar } from '@/components/common/PWARegistrar';

const CommandPalette = dynamic(
  () => import('@/components/search/CommandPalette').then((m) => m.CommandPalette),
  { ssr: false }
);

function InnerShell({ children }: { children: React.ReactNode }) {
  const { settings, commandOpen } = useApp();

  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'}>
      <div className="flex min-h-screen flex-col bg-[#101116] text-[#F8FAFC]">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        {commandOpen && <CommandPalette />}
        <PWARegistrar />
        <ToastContainer />
      </div>
    </MotionConfig>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <InnerShell>{children}</InnerShell>
    </AppProvider>
  );
}
