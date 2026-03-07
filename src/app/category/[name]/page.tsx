import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDemoComparisons } from '@/lib/demo-data';
import { CATEGORIES, PLATFORMS, type PlatformId, type Category } from '@/types/market';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

function formatPercent(p: number): string {
  return `${(p * 100).toFixed(1)}%`;
}

function formatVolume(v: number | null): string {
  if (v === null) return '-';
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
  return `$${v}`;
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;

  const category = CATEGORIES.find((c) => c.id === name);
  if (!category) {
    notFound();
  }

  const comparisons = getDemoComparisons().filter(
    (c) => c.category === (name as Category)
  );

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
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.id}`}
                className={`transition-colors ${
                  c.id === name
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {c.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <section>
          <h1 className="text-2xl font-bold sm:text-3xl">{category.label}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {comparisons.length} event{comparisons.length !== 1 ? 's' : ''} tracked
          </p>
        </section>

        {comparisons.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            No events found in this category yet.
          </p>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {comparisons.map((c) => (
              <Link key={c.eventId} href={`/event/${c.slug}`}>
                <Card className="h-full transition-colors hover:bg-muted/40">
                  <CardHeader>
                    <CardTitle className="line-clamp-2 text-sm">
                      {c.eventTitle}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Platform probabilities */}
                    <div className="space-y-1.5">
                      {c.platformData.map((pd) => (
                        <div
                          key={pd.platform}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: PLATFORMS[pd.platform].color,
                              }}
                            />
                            <span className="text-xs text-muted-foreground">
                              {PLATFORMS[pd.platform].name}
                            </span>
                          </div>
                          <span className="font-mono text-sm font-semibold">
                            {formatPercent(pd.probability)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Footer info */}
                    <div className="flex items-center justify-between border-t pt-2">
                      <Badge variant="outline" className="text-[10px]">
                        Spread {formatPercent(c.probabilitySpread)}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {c.platformCount} platforms
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
