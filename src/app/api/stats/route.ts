import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = createServerSupabase();

  const [marketsResult, platformsResult] = await Promise.all([
    supabase
      .from('markets')
      .select('platform_id, probability, volume, raw_data', { count: 'exact' })
      .eq('status', 'open'),
    supabase.from('platforms').select('id'),
  ]);

  const markets = marketsResult.data || [];
  const activeMarkets = marketsResult.count || 0;
  const platformCount = platformsResult.data?.length || 0;

  let volume24h = 0;
  for (const m of markets) {
    const v = (m.raw_data as Record<string, unknown>)?.volume24h;
    if (typeof v === 'number') volume24h += v;
  }

  // Find max probability spread across markets with same-ish title (simple heuristic)
  // For now just report the range across all markets
  let maxProb = 0;
  let minProb = 1;
  for (const m of markets) {
    if (m.probability != null) {
      if (m.probability > maxProb) maxProb = m.probability;
      if (m.probability < minProb) minProb = m.probability;
    }
  }

  return NextResponse.json({
    activeMarkets,
    volume24h,
    maxSpread: maxProb - minProb,
    platformCount,
    lastSynced: markets[0]
      ? new Date().toISOString()
      : null,
  });
}
