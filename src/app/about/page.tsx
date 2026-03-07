import Link from 'next/link';
import { PLATFORMS } from '@/types/market';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function AboutPage() {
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
            <Link href="/about" className="font-semibold text-foreground">
              About
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        {/* ---- Introduction ---- */}
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">About OddsLens</h1>
          <p className="text-muted-foreground leading-relaxed">
            OddsLens is a cross-platform prediction market dashboard that
            aggregates odds from the leading forecasting platforms into a single,
            unified view. Spot arbitrage opportunities, track probability trends,
            and stay informed with related news - all in one place.
          </p>
        </section>

        <Separator />

        {/* ---- Platforms ---- */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Integrated Platforms</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.values(PLATFORMS).map((p) => (
              <Card key={p.id}>
                <CardHeader>
                  <CardTitle
                    className="text-base"
                    style={{ color: p.color }}
                  >
                    {p.name}
                  </CardTitle>
                  <CardDescription>{p.baseUrl}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {p.id === 'polymarket' && (
                    <p>
                      Blockchain-based prediction market built on Polygon.
                      Offers high liquidity markets across politics, crypto, and
                      current events.
                    </p>
                  )}
                  {p.id === 'manifold' && (
                    <p>
                      Play-money prediction market platform with a vibrant
                      community. Great for niche and long-tail questions.
                    </p>
                  )}
                  {p.id === 'kalshi' && (
                    <p>
                      CFTC-regulated exchange for event contracts. Offers
                      legally compliant real-money prediction markets in the US.
                    </p>
                  )}
                  {p.id === 'metaculus' && (
                    <p>
                      Community forecasting platform focused on science,
                      technology, and existential risk. Uses calibrated
                      aggregate predictions.
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        {/* ---- Data Refresh ---- */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Data Refresh Schedule</h2>
          <Card>
            <CardContent className="space-y-2 pt-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Market data sync</span>
                <span className="text-sm font-medium">Every 5 minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">News aggregation</span>
                <span className="text-sm font-medium">Every 15 minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Price history snapshots</span>
                <span className="text-sm font-medium">Hourly</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Cross-platform matching</span>
                <span className="text-sm font-medium">Every 10 minutes</span>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* ---- Disclaimer ---- */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Disclaimer</h2>
          <Card className="border-orange-500/30">
            <CardContent className="pt-4 text-sm text-muted-foreground leading-relaxed">
              <p className="font-semibold text-orange-400 mb-2">
                Not Financial Advice
              </p>
              <p>
                OddsLens is an informational tool only. The data displayed on
                this dashboard is aggregated from third-party prediction market
                platforms and is provided &quot;as is&quot; without any guarantees of
                accuracy or completeness.
              </p>
              <p className="mt-2">
                Nothing on this site constitutes financial advice, investment
                advice, trading advice, or any other sort of advice. You should
                not treat any of the content as such. OddsLens does not
                recommend that any prediction market contract be bought, sold,
                or held by you.
              </p>
              <p className="mt-2">
                Prediction market participation may be restricted or illegal in
                your jurisdiction. It is your responsibility to comply with all
                applicable laws and regulations. Always do your own research
                before making any decisions.
              </p>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* ---- Footer ---- */}
      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 text-center text-xs text-muted-foreground">
          <p>
            OddsLens - Cross-Platform Prediction Market Dashboard. Not financial
            advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
