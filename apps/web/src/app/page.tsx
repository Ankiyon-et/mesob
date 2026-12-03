import { FoundationCard } from '@bruh/ui';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-12">
      <FoundationCard title="Birr Notes foundation">
        <p>
          The monorepo bootstrap is in place. Product feature modules will be added after the
          foundation phases are complete.
        </p>
      </FoundationCard>
    </main>
  );
}
