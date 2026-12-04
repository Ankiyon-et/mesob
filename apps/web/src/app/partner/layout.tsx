import type { ReactNode } from 'react';

export const metadata = { title: 'Partner Portal' };

export default function PartnerLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8">{children}</div>;
}
