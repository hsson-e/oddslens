import Link from 'next/link';
import {
  getDemoComparisons,
  getDemoMovers,
  getDemoStats,
  getDemoNews,
} from '@/lib/demo-data';
import { PLATFORMS, CATEGORIES, type PlatformId } from '@/types/market';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { CategoryTabsClient } from './category-tabs-client';

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function platformColor(id: PlatformId) {
  return PLATFORMS[id]?.color ?? '#888';
}

function formatVolume(v: number | null): string {
  if (v === null) return '-';
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
  return `$${v}`;
}

function formatPercent(p: number): string {
  return `${(p * 100).toFixed(1)}%`;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Home() {
  const comparisons = getDemoComparisons();
  const movers = getDemoMovers();
  const stats = getDemoStats();
  const news = getDemoNews();

  // Top 5 by spread for the table
  const topSpreads = [...comparisons]
    .sort((a, b) => b.probabilitySpread - a.probabilitySpread)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ---- Header ---- */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="text-lg font-bold tracking-tight">
            OddsLens
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {CATEGORIES.slice(0, 5).map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.id}`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {c.label}
              </Link>
            ))}
            <Link
              href="/about"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              About
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8">
        {/* ---- Hero Summary Cards ---- */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                Active Markets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.activeMarkets.toLocaleString()}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                24h Volume
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatVolume(stats.volume24h)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                Max Spread
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatPercent(stats.maxSpread)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                Platforms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.platformCount}</p>
            </CardContent>
          </Card>
        </section>

        {/* ---- Category Tabs with table ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Cross-Platform Comparisons</h2>
          <CategoryTabsClient comparisons={comparisons} />
        </section>

        {/* ---- Top Spreads Table ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Top 5 Arbitrage Spreads</h2>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Spread</TableHead>
                    <TableHead className="text-right">Avg Prob</TableHead>
                    <TableHead className="text-center">Platforms</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topSpreads.map((c) => (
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
                      <TableCell className="text-right font-mono font-semibold text-orange-400">
                        {formatPercent(c.probabilitySpread)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {formatPercent(c.avgProbability)}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          {c.platformData.map((pd) => (
                            <span
                              key={pd.platform}
                              className="inline-block h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: platformColor(pd.platform) }}
                              title={PLATFORMS[pd.platform].name}
                            />
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </section>

        {/* ---- Movers ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Biggest Movers (24h)</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {movers.slice(0, 10).map((m) => (
              <Link key={m.slug} href={`/event/${m.slug}`}>
                <Card className="h-full transition-colors hover:bg-muted/40">
                  <CardContent className="flex flex-col gap-1 pt-4">
                    <p className="line-clamp-2 text-sm font-medium leading-tight">
                      {m.title}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-muted-foreground">
                        {PLATFORMS[m.platform].name}
                      </span>
                      <span
                        className={`font-mono text-sm font-bold ${
                          m.delta >= 0 ? 'text-green-500' : 'text-red-500'
                        }`}
                      >
                        {m.delta >= 0 ? '+' : ''}
                        {formatPercent(m.delta)}
                      </span>
                    </div>
                    <p className="font-mono text-lg font-bold">
                      {formatPercent(m.probability)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <Separator />

        {/* ---- News ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Related News</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between">
                <CardHeader>
                  <CardTitle className="line-clamp-2 text-sm">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  {item.summary && (
                    <p className="line-clamp-3 text-xs text-muted-foreground">
                      {item.summary}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <Badge variant="outline" className="text-[10px]">
                      {item.source === 'reddit' ? `Reddit` : 'News'}
                    </Badge>
                    <time>
                      {new Date(item.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 text-xs font-medium text-primary hover:underline"
                  >
                    Read more
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      {/* ---- Footer ---- */}
      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 text-center text-xs text-muted-foreground">
          <p>
            OddsLens - Cross-Platform Prediction Market Dashboard. Not financial
            advice.
          </p>
          <p>
            Data sourced from Polymarket, Manifold, Kalshi & Metaculus.
          </p>
        </div>
      </footer>
    </div>
  );
}
