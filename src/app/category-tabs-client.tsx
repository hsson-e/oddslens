'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CATEGORIES, PLATFORMS, type PlatformId, type CrossPlatformComparison } from '@/types/market';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function formatPercent(p: number): string {
  return `${(p * 100).toFixed(1)}%`;
}

function formatVolume(v: number | null): string {
  if (v === null) return '-';
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
  return `$${v}`;
}

function platformColor(id: PlatformId) {
  return PLATFORMS[id]?.color ?? '#888';
}

export function CategoryTabsClient({
  comparisons,
}: {
  comparisons: CrossPlatformComparison[];
}) {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered =
    activeCategory === 'all'
      ? comparisons
      : comparisons.filter((c) => c.category === activeCategory);

  return (
    <div className="space-y-4">
      {/* Tab buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory('all')}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            activeCategory === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeCategory === c.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Category</TableHead>
                {Object.values(PLATFORMS).map((p) => (
                  <TableHead key={p.id} className="text-center">
                    <span style={{ color: p.color }}>{p.name}</span>
                  </TableHead>
                ))}
                <TableHead className="text-right">Spread</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3 + Object.keys(PLATFORMS).length}
                    className="text-center text-muted-foreground"
                  >
                    No events in this category.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((c) => {
                  const byPlatform = Object.fromEntries(
                    c.platformData.map((pd) => [pd.platform, pd])
                  );
                  return (
                    <TableRow key={c.eventId}>
                      <TableCell>
                        <Link
                          href={`/event/${c.slug}`}
                          className="font-medium hover:underline"
                        >
                          {c.eventTitle}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{c.category}</Badge>
                      </TableCell>
                      {Object.keys(PLATFORMS).map((pid) => {
                        const pd = byPlatform[pid];
                        return (
                          <TableCell
                            key={pid}
                            className="text-center font-mono"
                          >
                            {pd ? formatPercent(pd.probability) : '-'}
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-right font-mono font-semibold text-orange-400">
                        {formatPercent(c.probabilitySpread)}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
