export interface NormalizedMarket {
  platformId: 'polymarket' | 'manifold' | 'kalshi' | 'metaculus';
  platformMarketId: string;
  title: string;
  url: string;
  probability: number; // 0~1
  volume: number | null;
  volume24h: number | null;
  liquidity: number | null;
  status: 'open' | 'closed' | 'resolved';
  closeDate: string | null;
  rawData: Record<string, unknown>;
}

// ---------- Polymarket ----------

interface PolymarketRaw {
  id: string;
  question: string;
  slug: string;
  outcomePrices: string; // JSON stringified array e.g. '["0.65","0.35"]'
  volume: number;
  volume24hr: number;
  liquidity: number;
  endDate: string;
  active: boolean;
}

export function normalizePolymarket(raw: PolymarketRaw): NormalizedMarket {
  let probability = 0;
  try {
    const prices: string[] = JSON.parse(raw.outcomePrices);
    probability = parseFloat(prices[0]) || 0;
  } catch {
    probability = 0;
  }

  return {
    platformId: 'polymarket',
    platformMarketId: raw.id,
    title: raw.question,
    url: `https://polymarket.com/event/${raw.slug}`,
    probability,
    volume: raw.volume ?? null,
    volume24h: raw.volume24hr ?? null,
    liquidity: raw.liquidity ?? null,
    status: raw.active ? 'open' : 'closed',
    closeDate: raw.endDate ?? null,
    rawData: raw as unknown as Record<string, unknown>,
  };
}

// ---------- Manifold ----------

interface ManifoldRaw {
  id: string;
  question: string;
  slug: string;
  probability: number;
  volume: number;
  volume24Hours: number;
  totalLiquidity: number;
  url: string;
  closeTime: number; // epoch ms
  isResolved: boolean;
}

export function normalizeManifold(raw: ManifoldRaw): NormalizedMarket {
  let status: NormalizedMarket['status'] = 'open';
  if (raw.isResolved) {
    status = 'resolved';
  } else if (raw.closeTime && raw.closeTime < Date.now()) {
    status = 'closed';
  }

  return {
    platformId: 'manifold',
    platformMarketId: raw.id,
    title: raw.question,
    url: raw.url ?? `https://manifold.markets/${raw.slug}`,
    probability: raw.probability ?? 0,
    volume: raw.volume ?? null,
    volume24h: raw.volume24Hours ?? null,
    liquidity: raw.totalLiquidity ?? null,
    status,
    closeDate: raw.closeTime ? new Date(raw.closeTime).toISOString() : null,
    rawData: raw as unknown as Record<string, unknown>,
  };
}

// ---------- Kalshi ----------

interface KalshiRaw {
  ticker: string;
  event_ticker: string;
  title: string;
  yes_bid: number;
  yes_ask: number;
  volume: number;
  volume_24h: number;
  open_interest: number;
  close_time: string;
}

export function normalizeKalshi(raw: KalshiRaw): NormalizedMarket {
  const probability = (raw.yes_bid + raw.yes_ask) / 2 / 100;

  return {
    platformId: 'kalshi',
    platformMarketId: raw.ticker,
    title: raw.title,
    url: `https://kalshi.com/markets/${raw.event_ticker}/${raw.ticker}`,
    probability,
    volume: raw.volume ?? null,
    volume24h: raw.volume_24h ?? null,
    liquidity: raw.open_interest ?? null,
    status: 'open',
    closeDate: raw.close_time ?? null,
    rawData: raw as unknown as Record<string, unknown>,
  };
}

// ---------- Metaculus ----------

interface MetaculusRaw {
  id: number;
  title: string;
  community_prediction?: {
    full?: {
      q2?: number;
    };
  };
  number_of_predictions: number;
  publish_time: string;
  close_time: string;
}

export function normalizeMetaculus(raw: MetaculusRaw): NormalizedMarket {
  const probability = raw.community_prediction?.full?.q2 ?? 0;

  return {
    platformId: 'metaculus',
    platformMarketId: String(raw.id),
    title: raw.title,
    url: `https://www.metaculus.com/questions/${raw.id}`,
    probability,
    volume: null,
    volume24h: null,
    liquidity: null,
    status: 'open',
    closeDate: raw.close_time ?? null,
    rawData: raw as unknown as Record<string, unknown>,
  };
}
