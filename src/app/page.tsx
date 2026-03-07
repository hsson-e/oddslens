import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import {
  getDemoComparisons,
  getDemoMovers,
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
// Data fetching
// ---------------------------------------------------------------------------

interface DbMarket {
  id: string;
  platform_id: PlatformId;
  title: string;
  url: string;
  probability: number;
  volume: number | null;
  raw_data: Record<string, unknown>;
  last_synced_at: string;
}

async function getStats() {
  try {
    const supabase = createServerSupabase();
    const { data, count } = await supabase
      .from('markets')
      .select('platform_id, probability, volume, raw_data', { count: 'exact' })
      .eq('status', 'open');

    if (!data || data.length === 0) return null;

    const markets = data as DbMarket[];
    let volume24h = 0;
    const platforms = new Set<string>();

    for (const m of markets) {
      platforms.add(m.platform_id);
      const v = m.raw_data?.volume24h;
      if (typeof v === 'number') volume24h += v;
    }

    return {
      activeMarkets: count || markets.length,
      volume24h,
      maxSpread: 0.09, // placeholder until event matching
      platformCount: platforms.size,
    };
  } catch {
    return null;
  }
}

async function getTopMarkets() {
  try {
    const supabase = createServerSupabase();
    const { data } = await supabase
      .from('markets')
      .select('*')
      .eq('status', 'open')
      .order('volume', { ascending: false, nullsFirst: false })
      .limit(20);

    return (data as DbMarket[] | null) || [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export const revalidate = 300; // ISR: revalidate every 5 minutes

export default async function Home() {
  const [stats, topMarkets] = await Promise.all([getStats(), getTopMarkets()]);

  // Use real stats if available, otherwise demo
  const displayStats = stats || {
    activeMarkets: 0,
    volume24h: 0,
    maxSpread: 0,
    platformCount: 4,
  };

  const hasRealData = stats !== null && stats.activeMarkets > 0;

  // Cross-platform comparisons still use demo data until event matching is built
  const comparisons = getDemoComparisons();
  const movers = getDemoMovers();
  const news = getDemoNews();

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
              <p className="text-3xl font-bold">{displayStats.activeMarkets.toLocaleString()}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                24h Volume
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatVolume(displayStats.volume24h)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                Max Spread
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatPercent(displayStats.maxSpread)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                Platforms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{displayStats.platformCount}</p>
            </CardContent>
          </Card>
        </section>

        {/* ---- Live Markets from Supabase ---- */}
        {hasRealData && topMarkets.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">
              Live Markets
              <span className="ml-2 inline-block h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            </h2>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Market</TableHead>
                      <TableHead>Platform</TableHead>
                      <TableHead className="text-right">Probability</TableHead>
                      <TableHead className="text-right">Volume</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topMarkets.map((m: DbMarket) => (
                      <TableRow key={m.id}>
                        <TableCell>
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium hover:underline"
                          >
                            {m.title.length > 80 ? m.title.slice(0, 77) + '...' : m.title}
                          </a>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            style={{ borderColor: platformColor(m.platform_id) }}
                            className="border"
                          >
                            {PLATFORMS[m.platform_id]?.name || m.platform_id}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          {formatPercent(m.probability)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">
                          {formatVolume(m.volume)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        )}

        {/* ---- Category Tabs with table (demo cross-platform data) ---- */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">
            Cross-Platform Comparisons
            {!hasRealData && (
              <Badge variant="outline" className="ml-2 text-xs font-normal">Demo</Badge>
            )}
          </h2>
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
