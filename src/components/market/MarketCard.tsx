import Link from 'next/link';
import type { CrossPlatformComparison } from '@/types/market';
import { PLATFORMS } from '@/types/market';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PlatformBadge from '@/components/market/PlatformBadge';

interface MarketCardProps {
  event: CrossPlatformComparison;
}

function formatVolume(v: number | null): string {
  if (v == null) return '--';
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
  return `$${v.toFixed(0)}`;
}

export default function MarketCard({ event }: MarketCardProps) {
  const totalVolume = event.platformData.reduce(
    (sum, d) => sum + (d.volume ?? 0),
    0
  );

  return (
    <Link href={`/event/${event.slug}`} className="block">
      <Card className="h-full transition-shadow hover:shadow-md dark:hover:shadow-foreground/5">
        <CardHeader>
          <CardTitle className="line-clamp-2 text-sm leading-snug">
            {event.eventTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {/* Platform probability bars */}
          <div className="flex flex-col gap-2">
            {event.platformData.map((d) => {
              const pct = d.probability * 100;
              return (
                <div key={d.platform} className="flex items-center gap-2">
                  <PlatformBadge platformId={d.platform} />
                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: PLATFORMS[d.platform].color,
                      }}
                    />
                  </div>
                  <span
                    className="w-12 text-right text-xs font-semibold"
                    style={{ color: PLATFORMS[d.platform].color }}
                  >
                    {pct.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>

          {/* Footer info */}
          <div className="flex items-center justify-between border-t border-border/40 pt-2">
            <span
              className={`text-xs font-medium ${
                event.probabilitySpread * 100 >= 10
                  ? 'text-red-500'
                  : event.probabilitySpread * 100 >= 5
                    ? 'text-orange-500'
                    : 'text-muted-foreground'
              }`}
            >
              Spread {(event.probabilitySpread * 100).toFixed(1)}%p
            </span>
            <span className="text-xs text-muted-foreground">
              Vol {formatVolume(totalVolume)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
