'use client';

import React from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from '@/components/providers/AppProvider';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { CommandPalette } from '@/components/search/CommandPalette';
import { ToastContainer } from '@/components/common/ToastContainer';

function InnerShell({ children }: { children: React.ReactNode }) {
  const { settings } = useApp();
  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'}>
      <div className="flex min-h-screen flex-col bg-[#101116] text-[#F8FAFC]">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CommandPalette />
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
