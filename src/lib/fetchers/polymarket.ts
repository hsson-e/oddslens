import {
  type NormalizedMarket,
  normalizePolymarket,
} from '@/lib/normalizers/market-normalizer';

const POLYMARKET_API_URL =
  'https://gamma-api.polymarket.com/markets?active=true&limit=100&order=volume24hr&ascending=false';

export async function fetchPolymarketMarkets(): Promise<NormalizedMarket[]> {
  try {
    const response = await fetch(POLYMARKET_API_URL);

    if (!response.ok) {
      throw new Error(
        `Polymarket API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();

    // The API returns an array of market objects
    const markets = Array.isArray(data) ? data : [];

    return markets.map((market) =>
      normalizePolymarket({
        id: market.id,
        question: market.question,
        slug: market.slug,
        outcomePrices: market.outcomePrices,
        volume: market.volume,
        volume24hr: market.volume24hr,
        liquidity: market.liquidity,
        endDate: market.endDate,
        active: market.active,
      })
    );
  } catch (error) {
    console.error('[Polymarket] Failed to fetch markets:', error);
    return [];
  }
}
