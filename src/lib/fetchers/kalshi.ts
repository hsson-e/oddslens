import {
  type NormalizedMarket,
  normalizeKalshi,
} from '@/lib/normalizers/market-normalizer';

const KALSHI_API_URL =
  'https://api.elections.kalshi.com/trade-api/v2/markets?limit=100&status=open';

export async function fetchKalshiMarkets(): Promise<NormalizedMarket[]> {
  try {
    const response = await fetch(KALSHI_API_URL);

    if (!response.ok) {
      throw new Error(
        `Kalshi API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();

    // Kalshi wraps the array in a "markets" key
    const markets = Array.isArray(data?.markets) ? data.markets : [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return markets.map((market: any) =>
      normalizeKalshi({
        ticker: market.ticker,
        event_ticker: market.event_ticker,
        title: market.title,
        yes_bid: market.yes_bid,
        yes_ask: market.yes_ask,
        volume: market.volume,
        volume_24h: market.volume_24h,
        open_interest: market.open_interest,
        close_time: market.close_time,
      })
    );
  } catch (error) {
    console.error('[Kalshi] Failed to fetch markets:', error);
    return [];
  }
}
