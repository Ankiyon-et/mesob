'use client';

import dynamic from 'next/dynamic';
import { DisguiseApp } from '@/modules/disguise';
import { useAppStore } from '@/shared/app-state/store';

const loading = () => <div className="bg-background min-h-screen" aria-hidden />;
const PinSetup = dynamic(() => import('../modules/access').then((mod) => mod.PinSetup), {
  ssr: false,
  loading,
});
const VaultShell = dynamic(() => import('../modules/vault').then((mod) => mod.VaultShell), {
  ssr: false,
  loading,
});

export function SurvivorApp() {
  const mode = useAppStore((state) => state.mode);

  if (mode === 'setup') return <PinSetup />;
  if (mode === 'vault' || mode === 'decoy') return <VaultShell />;
  return <DisguiseApp />;
}
