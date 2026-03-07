'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CATEGORIES } from '@/types/market';

interface CategoryTabsProps {
  selected: string;
  onSelect: (category: string) => void;
}

const ALL_TAB = { id: 'all', label: 'All' } as const;

export default function CategoryTabs({
  selected,
  onSelect,
}: CategoryTabsProps) {
  return (
    <Tabs value={selected} onValueChange={onSelect}>
      <TabsList className="flex-wrap">
        <TabsTrigger value={ALL_TAB.id}>{ALL_TAB.label}</TabsTrigger>
        {CATEGORIES.map((cat) => (
          <TabsTrigger key={cat.id} value={cat.id}>
            {cat.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
