import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDemoComparisons, getDemoNews, getDemoPriceHistories } from '@/lib/demo-data';
import { PLATFORMS, type PlatformId } from '@/types/market';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ProbabilityChartClient } from './probability-chart-client';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatPercent(p: number): string {
  return `${(p * 100).toFixed(1)}%`;
}

function formatVolume(v: number | null): string {
  if (v === null) return '-';
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
  return `$${v}`;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const comparisons = getDemoComparisons();
  const event = comparisons.find((c) => c.slug === slug);

  if (!event) {
    notFound();
  }

  const allNews = getDemoNews();
  const relatedNews = allNews.filter((n) => n.unifiedEventId === event.eventId);
  const priceHistories = getDemoPriceHistories(slug);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ---- Header ---- */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="text-lg font-bold tracking-tight">
            OddsLens
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Dashboard
            </Link>
            <Link
              href="/about"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              About
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        {/* ---- Title + Meta ---- */}
        <section>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{event.category}</Badge>
            {event.resolutionDate && (
              <span className="text-xs text-muted-foreground">
                Resolves{' '}
                {new Date(event.resolutionDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            {event.eventTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tracked on {event.platformCount} platform
            {event.platformCount > 1 ? 's' : ''} | Spread{' '}
            <span className="font-mono font-semibold text-orange-400">
              {formatPercent(event.probabilitySpread)}
            </span>
          </p>
        </section>

        {/* ---- Platform Comparison ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Platform Comparison</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {event.platformData.map((pd) => (
              <Card key={pd.platform}>
                <CardHeader>
                  <CardTitle
                    className="text-sm"
                    style={{ color: PLATFORMS[pd.platform].color }}
                  >
                    {PLATFORMS[pd.platform].name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-3xl font-bold font-mono">
                    {formatPercent(pd.probability)}
                  </p>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Volume</span>
                    <span className="font-mono">{formatVolume(pd.volume)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>24h Vol</span>
                    <span className="font-mono">{formatVolume(pd.volume24h)}</span>
                  </div>
                  <a
                    href={pd.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" size="sm" className="mt-2 w-full">
                      View on {PLATFORMS[pd.platform].name}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ---- Price Chart ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Probability Trend (7d)</h2>
          <Card>
            <CardContent className="pt-4">
              <ProbabilityChartClient
                priceHistories={priceHistories}
              />
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* ---- Related News ---- */}
        {relatedNews.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Related News</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedNews.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle className="text-sm">{item.title}</CardTitle>
                    <CardDescription>
                      {item.source === 'reddit' ? 'Reddit' : 'News'} -{' '}
                      {new Date(item.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </CardDescription>
                  </CardHeader>
                  {item.summary && (
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        {item.summary}
                      </p>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
                      >
                        Read more
                      </a>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* ---- Platform Links ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Trade on</h2>
          <div className="flex flex-wrap gap-3">
            {event.platformData.map((pd) => (
              <a
                key={pd.platform}
                href={pd.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="outline"
                  size="lg"
                  style={{ borderColor: PLATFORMS[pd.platform].color }}
                >
                  <span
                    className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: PLATFORMS[pd.platform].color }}
                  />
                  {PLATFORMS[pd.platform].name}
                </Button>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
