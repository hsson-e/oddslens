import { ExternalLink } from 'lucide-react';
import type { CrossPlatformComparison } from '@/types/market';
import { PLATFORMS } from '@/types/market';

interface PlatformComparisonProps {
  platforms: CrossPlatformComparison['platformData'];
}

export default function PlatformComparison({
  platforms,
}: PlatformComparisonProps) {
  const sorted = [...platforms].sort(
    (a, b) => b.probability - a.probability
  );

  return (
    <div className="flex flex-col gap-4">
      {sorted.map((d) => {
        const pct = d.probability * 100;
        const platform = PLATFORMS[d.platform];

        return (
          <div key={d.platform} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="text-sm font-semibold"
                  style={{ color: platform.color }}
                >
                  {platform.name}
                </span>
                <span className="text-lg font-bold text-foreground">
                  {pct.toFixed(1)}%
                </span>
              </div>
              <a
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                View
                <ExternalLink className="size-3" />
              </a>
            </div>

            {/* Horizontal bar */}
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  backgroundColor: platform.color,
                }}
              />
            </div>

            {/* Meta info */}
            <div className="flex gap-4 text-[11px] text-muted-foreground">
              {d.volume != null && (
                <span>
                  Volume: $
                  {d.volume >= 1_000_000
                    ? `${(d.volume / 1_000_000).toFixed(1)}M`
                    : d.volume >= 1_000
                      ? `${(d.volume / 1_000).toFixed(1)}K`
                      : d.volume.toFixed(0)}
                </span>
              )}
              <span>
                Synced{' '}
                {new Date(d.lastSynced).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
