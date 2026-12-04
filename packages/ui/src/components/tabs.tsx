'use client';

import { useId, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Button } from './button';

export type TabItem = Readonly<{
  value: string;
  label: string;
  content: ReactNode;
}>;

export type TabsProps = Readonly<{
  tabs: TabItem[];
  defaultValue?: string;
  className?: string;
}>;

export function Tabs({ tabs, defaultValue, className }: TabsProps) {
  const baseId = useId();
  const [activeTab, setActiveTab] = useState(defaultValue ?? tabs[0]?.value);

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div role="tablist" className="border-border bg-card inline-flex w-fit rounded-lg border p-1">
        {tabs.map((tab) => {
          const selected = tab.value === activeTab;
          return (
            <Button
              key={tab.value}
              id={`${baseId}-${tab.value}-tab`}
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-${tab.value}-panel`}
              variant={selected ? 'secondary' : 'ghost'}
              size="md"
              onClick={() => setActiveTab(tab.value)}
            >
              {tab.label}
            </Button>
          );
        })}
      </div>
      {tabs.map((tab) => {
        const selected = tab.value === activeTab;
        return (
          <div
            key={tab.value}
            id={`${baseId}-${tab.value}-panel`}
            role="tabpanel"
            aria-labelledby={`${baseId}-${tab.value}-tab`}
            hidden={!selected}
          >
            {selected ? tab.content : null}
          </div>
        );
      })}
    </div>
  );
}
