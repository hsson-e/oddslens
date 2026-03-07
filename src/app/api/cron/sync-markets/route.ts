import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { fetchPolymarketMarkets } from '@/lib/fetchers/polymarket';
import { fetchManifoldMarkets } from '@/lib/fetchers/manifold';
import { fetchKalshiMarkets } from '@/lib/fetchers/kalshi';
import { fetchMetaculusMarkets } from '@/lib/fetchers/metaculus';
import type { NormalizedMarket } from '@/lib/normalizers/market-normalizer';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Allow up to 60s for fetching all platforms

export async function GET(request: NextRequest) {
  // Verify CRON_SECRET if set
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const supabase = createServerSupabase();
  const results: Record<string, { count: number; inserted: number; error?: string }> = {};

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
        results[name] = { count: markets.length, inserted: 0 };

        if (markets.length === 0) return;

        // Upsert markets in batches of 50
        const batchSize = 50;
        let inserted = 0;

        for (let i = 0; i < markets.length; i += batchSize) {
          const batch = markets.slice(i, i + batchSize);
          const rows = batch.map(toDbRow);

          const { error } = await supabase
            .from('markets')
            .upsert(rows, {
              onConflict: 'platform_id,platform_market_id',
              ignoreDuplicates: false,
            });

          if (error) {
            console.error(`[SyncMarkets] ${name} upsert error:`, error);
          } else {
            inserted += batch.length;
          }
        }

        results[name].inserted = inserted;
      } catch (error) {
        console.error(`[SyncMarkets] ${name} failed:`, error);
        results[name] = {
          count: 0,
          inserted: 0,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    })
  );

  const totalMarkets = Object.values(results).reduce((sum, r) => sum + r.count, 0);
  const totalInserted = Object.values(results).reduce((sum, r) => sum + r.inserted, 0);

  return NextResponse.json({
    success: true,
    syncedAt: new Date().toISOString(),
    totalMarkets,
    totalInserted,
    platforms: results,
  });
}

function toDbRow(m: NormalizedMarket) {
  return {
    platform_id: m.platformId,
    platform_market_id: m.platformMarketId,
    title: m.title,
    url: m.url,
    probability: m.probability,
    volume: m.volume,
    liquidity: m.liquidity,
    status: m.status,
    close_date: m.closeDate,
    raw_data: {
      ...m.rawData,
      volume24h: m.volume24h,
    },
    last_synced_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}
