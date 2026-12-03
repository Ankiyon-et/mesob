import type { ReactNode } from 'react';

type FoundationCardProps = Readonly<{
  title: string;
  children: ReactNode;
}>;

export function FoundationCard({ title, children }: FoundationCardProps) {
  return (
    <section className="w-full rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium tracking-wide text-stone-500 uppercase">Project status</p>
      <h1 className="mt-2 text-3xl font-semibold text-stone-900">{title}</h1>
      <div className="mt-4 leading-7 text-stone-700">{children}</div>
    </section>
  );
}
