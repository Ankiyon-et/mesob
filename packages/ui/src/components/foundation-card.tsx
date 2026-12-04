import type { ReactNode } from 'react';

export type FoundationCardProps = Readonly<{
  title: string;
  children: ReactNode;
}>;

export function FoundationCard({ title, children }: FoundationCardProps) {
  return (
    <section className="border-border bg-card text-card-foreground w-full rounded-lg border p-6 shadow-sm">
      <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
        Project status
      </p>
      <h1 className="text-foreground mt-2 text-3xl font-semibold">{title}</h1>
      <div className="text-muted-foreground mt-4 leading-7">{children}</div>
    </section>
  );
}
