import {
  type NormalizedMarket,
  normalizeManifold,
} from '@/lib/normalizers/market-normalizer';

const MANIFOLD_API_URL =
  'https://api.manifold.markets/v0/markets?limit=100&sort=last-updated-time&order=desc';

export async function fetchManifoldMarkets(): Promise<NormalizedMarket[]> {
  try {
    const response = await fetch(MANIFOLD_API_URL);

    if (!response.ok) {
      throw new Error(
        `Manifold API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();

    const markets = Array.isArray(data) ? data : [];

    return markets.map((market) =>
      normalizeManifold({
        id: market.id,
        question: market.question,
        slug: market.slug,
        probability: market.probability,
        volume: market.volume,
        volume24Hours: market.volume24Hours,
        totalLiquidity: market.totalLiquidity,
        url: market.url,
        closeTime: market.closeTime,
        isResolved: market.isResolved,
      })
    );
  } catch (error) {
    console.error('[Manifold] Failed to fetch markets:', error);
    return [];
  }
}
