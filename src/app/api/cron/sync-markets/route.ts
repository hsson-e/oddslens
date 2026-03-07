import { NextRequest, NextResponse } from 'next/server';
import { fetchPolymarketMarkets } from '@/lib/fetchers/polymarket';
import { fetchManifoldMarkets } from '@/lib/fetchers/manifold';
import { fetchKalshiMarkets } from '@/lib/fetchers/kalshi';
import { fetchMetaculusMarkets } from '@/lib/fetchers/metaculus';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Verify CRON_SECRET if set
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const results: Record<string, { count: number; error?: string }> = {};

  // Fetch from each platform independently - errors don't block others
  const fetchers = [
    { name: 'polymarket', fn: fetchPolymarketMarkets },
    { name: 'manifold', fn: fetchManifoldMarkets },
    { name: 'kalshi', fn: fetchKalshiMarkets },
    { name: 'metaculus', fn: fetchMetaculusMarkets },
  ] as const;

  await Promise.allSettled(
    fetchers.map(async ({ name, fn }) => {
      try {
        const markets = await fn();
        results[name] = { count: markets.length };
      } catch (error) {
        console.error(`[SyncMarkets] ${name} failed:`, error);
        results[name] = {
          count: 0,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    })
  );

  const totalMarkets = Object.values(results).reduce(
    (sum, r) => sum + r.count,
    0
  );

  return NextResponse.json({
    success: true,
    syncedAt: new Date().toISOString(),
    totalMarkets,
    platforms: results,
    note: 'Demo mode - data not persisted to Supabase',
  });
}
