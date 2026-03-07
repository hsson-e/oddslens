import Link from 'next/link';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { PlatformId } from '@/types/market';
import { PLATFORMS } from '@/types/market';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PlatformBadge from '@/components/market/PlatformBadge';

interface Mover {
  title: string;
  slug: string;
  delta: number;
  platform: PlatformId;
  probability: number;
}

interface MoversSectionProps {
  movers: Mover[];
}

export default function MoversSection({ movers }: MoversSectionProps) {
  const sorted = [...movers].sort(
    (a, b) => Math.abs(b.delta) - Math.abs(a.delta)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Biggest Movers (24h)</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {sorted.map((m) => {
          const isUp = m.delta > 0;
          return (
            <Link
              key={`${m.slug}-${m.platform}`}
              href={`/event/${m.slug}`}
              className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-muted/50"
            >
              <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                  isUp
                    ? 'bg-green-500/10 text-green-500'
                    : 'bg-red-500/10 text-red-500'
                }`}
              >
                {isUp ? (
                  <TrendingUp className="size-4" />
                ) : (
                  <TrendingDown className="size-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {m.title}
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <PlatformBadge platformId={m.platform} />
                  <span className="text-xs text-muted-foreground">
                    {(m.probability * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <span
                className={`shrink-0 text-sm font-bold ${
                  isUp ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {isUp ? '+' : ''}
                {(m.delta * 100).toFixed(1)}%p
              </span>
            </Link>
          );
        })}

        {sorted.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No significant movers right now
          </p>
        )}
      </CardContent>
    </Card>
  );
}
