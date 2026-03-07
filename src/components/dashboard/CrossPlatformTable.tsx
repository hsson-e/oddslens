'use client';

import Link from 'next/link';
import type { CrossPlatformComparison, PlatformId } from '@/types/market';
import { PLATFORMS } from '@/types/market';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import PlatformBadge from '@/components/market/PlatformBadge';

const PLATFORM_ORDER: PlatformId[] = [
  'polymarket',
  'manifold',
  'kalshi',
  'metaculus',
];

function spreadColorClass(spread: number): string {
  if (spread >= 10) return 'text-red-500 font-semibold';
  if (spread >= 5) return 'text-orange-500 font-medium';
  return 'text-muted-foreground';
}

interface CrossPlatformTableProps {
  comparisons: CrossPlatformComparison[];
}

export default function CrossPlatformTable({
  comparisons,
}: CrossPlatformTableProps) {
  return (
    <div>
      {/* Desktop Table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[240px]">Event</TableHead>
              {PLATFORM_ORDER.map((pid) => (
                <TableHead key={pid} className="text-center">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: PLATFORMS[pid].color }}
                  >
                    {PLATFORMS[pid].name}
                  </span>
                </TableHead>
              ))}
              <TableHead className="text-center">Spread</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comparisons.map((c) => {
              const dataMap = new Map(
                c.platformData.map((d) => [d.platform, d])
              );
              return (
                <TableRow key={c.eventId}>
                  <TableCell>
                    <Link
                      href={`/event/${c.slug}`}
                      className="font-medium text-foreground hover:underline"
                    >
                      {c.eventTitle}
                    </Link>
                    {c.resolutionDate && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Resolves{' '}
                        {new Date(c.resolutionDate).toLocaleDateString()}
                      </p>
                    )}
                  </TableCell>
                  {PLATFORM_ORDER.map((pid) => {
                    const d = dataMap.get(pid);
                    return (
                      <TableCell key={pid} className="text-center">
                        {d ? (
                          <span
                            className="text-sm font-semibold"
                            style={{ color: PLATFORMS[pid].color }}
                          >
                            {(d.probability * 100).toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            --
                          </span>
                        )}
                      </TableCell>
                    );
                  })}
                  <TableCell className="text-center">
                    <span
                      className={spreadColorClass(c.probabilitySpread * 100)}
                    >
                      {(c.probabilitySpread * 100).toFixed(1)}%p
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {comparisons.map((c) => (
          <Link
            key={c.eventId}
            href={`/event/${c.slug}`}
            className="rounded-xl border border-border/60 bg-card p-4 transition-colors hover:bg-muted/30"
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <h3 className="text-sm font-medium leading-snug text-foreground">
                {c.eventTitle}
              </h3>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 text-xs ${
                  c.probabilitySpread * 100 >= 10
                    ? 'bg-red-500/10 text-red-500'
                    : c.probabilitySpread * 100 >= 5
                      ? 'bg-orange-500/10 text-orange-500'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {(c.probabilitySpread * 100).toFixed(1)}%p
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {c.platformData.map((d) => (
                <div key={d.platform} className="flex items-center gap-1.5">
                  <PlatformBadge platformId={d.platform} />
                  <span
                    className="text-sm font-semibold"
                    style={{ color: PLATFORMS[d.platform].color }}
                  >
                    {(d.probability * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
