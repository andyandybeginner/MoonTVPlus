import { ReactNode } from 'react';
import { notFound } from 'next/navigation';

import TVCompatNotice from '@/components/tv/TVCompatNotice';
import TVRemoteReceiver from '@/components/tv/TVRemoteReceiver';
import TVTizenKeyBridge from '@/components/tv/TVTizenKeyBridge';
import { isTVModeEnabled } from '@/lib/tv-mode';

import './tv-legacy.css';

export const metadata = {
  title: 'TV - MoonTV Plus',
};

export default function Layout({ children }: { children: ReactNode }) {
  if (!isTVModeEnabled()) {
    notFound();
  }

  return (
    <>
      {children}
      <TVRemoteReceiver />
      <TVTizenKeyBridge />
      <TVCompatNotice />
    </>
  );
}
