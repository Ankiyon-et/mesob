import type { ReactNode } from 'react';

export const metadata = { title: 'Partner Portal' };

export default function PartnerLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6">{children}</div>;
}
