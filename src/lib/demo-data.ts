import type {
  CrossPlatformComparison,
  NewsItem,
  PriceHistory,
  PlatformId,
  Category,
} from '@/types/market';

// ---------------------------------------------------------------------------
// Cross-Platform Comparisons
// ---------------------------------------------------------------------------

export function getDemoComparisons(): CrossPlatformComparison[] {
  const now = new Date().toISOString();
  return [
    {
      eventId: 'evt-1',
      eventTitle: 'Will Democrats win 2028 US Presidential Election?',
      slug: 'democrats-win-2028-presidential',
      category: 'politics',
      resolutionDate: '2028-11-10',
      platformData: [
        { platform: 'polymarket', probability: 0.46, volume: 52_000_000, volume24h: 1_200_000, url: 'https://polymarket.com/event/democrats-2028', lastSynced: now },
        { platform: 'kalshi', probability: 0.43, volume: 18_000_000, volume24h: 420_000, url: 'https://kalshi.com/markets/dem-2028', lastSynced: now },
        { platform: 'metaculus', probability: 0.48, volume: null, volume24h: null, url: 'https://www.metaculus.com/questions/12345', lastSynced: now },
        { platform: 'manifold', probability: 0.45, volume: 340_000, volume24h: 8_500, url: 'https://manifold.markets/q/democrats-2028', lastSynced: now },
      ],
      platformCount: 4,
      probabilitySpread: 0.05,
      avgProbability: 0.455,
    },
    {
      eventId: 'evt-2',
      eventTitle: 'Fed Rate Cut in Q2 2026',
      slug: 'fed-rate-cut-q2-2026',
      category: 'economics',
      resolutionDate: '2026-06-30',
      platformData: [
        { platform: 'polymarket', probability: 0.72, volume: 31_000_000, volume24h: 890_000, url: 'https://polymarket.com/event/fed-rate-cut', lastSynced: now },
        { platform: 'kalshi', probability: 0.68, volume: 12_500_000, volume24h: 310_000, url: 'https://kalshi.com/markets/fed-q2-2026', lastSynced: now },
        { platform: 'manifold', probability: 0.75, volume: 180_000, volume24h: 4_200, url: 'https://manifold.markets/q/fed-rate-cut-q2', lastSynced: now },
      ],
      platformCount: 3,
      probabilitySpread: 0.07,
      avgProbability: 0.717,
    },
    {
      eventId: 'evt-3',
      eventTitle: 'GPT-5 Released Before July 2026',
      slug: 'gpt5-before-july-2026',
      category: 'tech',
      resolutionDate: '2026-07-01',
      platformData: [
        { platform: 'polymarket', probability: 0.61, volume: 8_500_000, volume24h: 420_000, url: 'https://polymarket.com/event/gpt5-release', lastSynced: now },
        { platform: 'metaculus', probability: 0.55, volume: null, volume24h: null, url: 'https://www.metaculus.com/questions/23456', lastSynced: now },
        { platform: 'manifold', probability: 0.58, volume: 95_000, volume24h: 3_100, url: 'https://manifold.markets/q/gpt5-release-date', lastSynced: now },
      ],
      platformCount: 3,
      probabilitySpread: 0.06,
      avgProbability: 0.58,
    },
    {
      eventId: 'evt-4',
      eventTitle: 'Bitcoin Above $150K by End of 2026',
      slug: 'bitcoin-150k-eoy-2026',
      category: 'crypto',
      resolutionDate: '2026-12-31',
      platformData: [
        { platform: 'polymarket', probability: 0.34, volume: 42_000_000, volume24h: 2_100_000, url: 'https://polymarket.com/event/btc-150k', lastSynced: now },
        { platform: 'kalshi', probability: 0.29, volume: 15_000_000, volume24h: 550_000, url: 'https://kalshi.com/markets/btc-150k-2026', lastSynced: now },
        { platform: 'manifold', probability: 0.38, volume: 210_000, volume24h: 6_700, url: 'https://manifold.markets/q/btc-150k-2026', lastSynced: now },
      ],
      platformCount: 3,
      probabilitySpread: 0.09,
      avgProbability: 0.337,
    },
    {
      eventId: 'evt-5',
      eventTitle: 'US Recession Declared in 2026',
      slug: 'us-recession-2026',
      category: 'economics',
      resolutionDate: '2026-12-31',
      platformData: [
        { platform: 'polymarket', probability: 0.22, volume: 19_000_000, volume24h: 480_000, url: 'https://polymarket.com/event/us-recession-2026', lastSynced: now },
        { platform: 'kalshi', probability: 0.25, volume: 9_200_000, volume24h: 210_000, url: 'https://kalshi.com/markets/recession-2026', lastSynced: now },
        { platform: 'metaculus', probability: 0.19, volume: null, volume24h: null, url: 'https://www.metaculus.com/questions/34567', lastSynced: now },
        { platform: 'manifold', probability: 0.27, volume: 120_000, volume24h: 2_900, url: 'https://manifold.markets/q/us-recession-2026', lastSynced: now },
      ],
      platformCount: 4,
      probabilitySpread: 0.08,
      avgProbability: 0.2325,
    },
    {
      eventId: 'evt-6',
      eventTitle: 'Tesla Robotaxi Launch in 2026',
      slug: 'tesla-robotaxi-2026',
      category: 'tech',
      resolutionDate: '2026-12-31',
      platformData: [
        { platform: 'polymarket', probability: 0.18, volume: 6_800_000, volume24h: 340_000, url: 'https://polymarket.com/event/tesla-robotaxi', lastSynced: now },
        { platform: 'manifold', probability: 0.24, volume: 72_000, volume24h: 1_800, url: 'https://manifold.markets/q/tesla-robotaxi-2026', lastSynced: now },
        { platform: 'metaculus', probability: 0.15, volume: null, volume24h: null, url: 'https://www.metaculus.com/questions/45678', lastSynced: now },
      ],
      platformCount: 3,
      probabilitySpread: 0.09,
      avgProbability: 0.19,
    },
    {
      eventId: 'evt-7',
      eventTitle: 'Champions League Winner 2026: Real Madrid',
      slug: 'ucl-winner-2026-real-madrid',
      category: 'sports',
      resolutionDate: '2026-06-01',
      platformData: [
        { platform: 'polymarket', probability: 0.21, volume: 14_000_000, volume24h: 670_000, url: 'https://polymarket.com/event/ucl-2026-real-madrid', lastSynced: now },
        { platform: 'kalshi', probability: 0.19, volume: 5_400_000, volume24h: 190_000, url: 'https://kalshi.com/markets/ucl-2026-rm', lastSynced: now },
      ],
      platformCount: 2,
      probabilitySpread: 0.02,
      avgProbability: 0.20,
    },
    {
      eventId: 'evt-8',
      eventTitle: 'First Human on Mars Before 2030',
      slug: 'human-mars-before-2030',
      category: 'science',
      resolutionDate: '2030-01-01',
      platformData: [
        { platform: 'metaculus', probability: 0.04, volume: null, volume24h: null, url: 'https://www.metaculus.com/questions/56789', lastSynced: now },
        { platform: 'manifold', probability: 0.07, volume: 45_000, volume24h: 900, url: 'https://manifold.markets/q/human-mars-2030', lastSynced: now },
        { platform: 'polymarket', probability: 0.05, volume: 2_300_000, volume24h: 85_000, url: 'https://polymarket.com/event/mars-2030', lastSynced: now },
      ],
      platformCount: 3,
      probabilitySpread: 0.03,
      avgProbability: 0.053,
    },
    {
      eventId: 'evt-9',
      eventTitle: 'TikTok Banned in US in 2026',
      slug: 'tiktok-banned-us-2026',
      category: 'culture',
      resolutionDate: '2026-12-31',
      platformData: [
        { platform: 'polymarket', probability: 0.35, volume: 11_000_000, volume24h: 510_000, url: 'https://polymarket.com/event/tiktok-ban-2026', lastSynced: now },
        { platform: 'kalshi', probability: 0.31, volume: 7_600_000, volume24h: 280_000, url: 'https://kalshi.com/markets/tiktok-ban', lastSynced: now },
        { platform: 'manifold', probability: 0.39, volume: 160_000, volume24h: 4_100, url: 'https://manifold.markets/q/tiktok-ban-2026', lastSynced: now },
      ],
      platformCount: 3,
      probabilitySpread: 0.08,
      avgProbability: 0.35,
    },
    {
      eventId: 'evt-10',
      eventTitle: 'Ethereum ETF Approved by SEC in 2026',
      slug: 'eth-etf-sec-2026',
      category: 'crypto',
      resolutionDate: '2026-12-31',
      platformData: [
        { platform: 'polymarket', probability: 0.82, volume: 28_000_000, volume24h: 1_400_000, url: 'https://polymarket.com/event/eth-etf-2026', lastSynced: now },
        { platform: 'kalshi', probability: 0.78, volume: 10_200_000, volume24h: 380_000, url: 'https://kalshi.com/markets/eth-etf', lastSynced: now },
        { platform: 'manifold', probability: 0.85, volume: 250_000, volume24h: 7_200, url: 'https://manifold.markets/q/eth-etf-sec', lastSynced: now },
        { platform: 'metaculus', probability: 0.80, volume: null, volume24h: null, url: 'https://www.metaculus.com/questions/67890', lastSynced: now },
      ],
      platformCount: 4,
      probabilitySpread: 0.07,
      avgProbability: 0.8125,
    },
  ];
}

// ---------------------------------------------------------------------------
// Top Movers
// ---------------------------------------------------------------------------

export function getDemoMovers(): {
  title: string;
  slug: string;
  delta: number;
  platform: PlatformId;
  probability: number;
}[] {
  return [
    { title: 'Fed Rate Cut in Q2 2026', slug: 'fed-rate-cut-q2-2026', delta: 0.08, platform: 'polymarket', probability: 0.72 },
    { title: 'Bitcoin Above $150K by End of 2026', slug: 'bitcoin-150k-eoy-2026', delta: -0.06, platform: 'kalshi', probability: 0.29 },
    { title: 'TikTok Banned in US in 2026', slug: 'tiktok-banned-us-2026', delta: 0.05, platform: 'polymarket', probability: 0.35 },
    { title: 'GPT-5 Released Before July 2026', slug: 'gpt5-before-july-2026', delta: 0.04, platform: 'metaculus', probability: 0.55 },
    { title: 'Tesla Robotaxi Launch in 2026', slug: 'tesla-robotaxi-2026', delta: -0.07, platform: 'manifold', probability: 0.24 },
    { title: 'Ethereum ETF Approved by SEC in 2026', slug: 'eth-etf-sec-2026', delta: 0.03, platform: 'polymarket', probability: 0.82 },
    { title: 'US Recession Declared in 2026', slug: 'us-recession-2026', delta: 0.06, platform: 'kalshi', probability: 0.25 },
    { title: 'Will Democrats win 2028 US Presidential Election?', slug: 'democrats-win-2028-presidential', delta: -0.03, platform: 'polymarket', probability: 0.46 },
    { title: 'First Human on Mars Before 2030', slug: 'human-mars-before-2030', delta: 0.01, platform: 'metaculus', probability: 0.04 },
    { title: 'Champions League Winner 2026: Real Madrid', slug: 'ucl-winner-2026-real-madrid', delta: -0.04, platform: 'polymarket', probability: 0.21 },
  ];
}

// ---------------------------------------------------------------------------
// Summary Stats
// ---------------------------------------------------------------------------

export function getDemoStats(): {
  activeMarkets: number;
  volume24h: number;
  maxSpread: number;
  platformCount: number;
} {
  return {
    activeMarkets: 1_247,
    volume24h: 9_840_000,
    maxSpread: 0.09,
    platformCount: 4,
  };
}

// ---------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------

export function getDemoNews(): NewsItem[] {
  return [
    {
      id: 'news-1',
      unifiedEventId: 'evt-2',
      source: 'google_news',
      title: 'Federal Reserve signals potential rate cut amid cooling inflation data',
      url: 'https://reuters.com/fed-rate-cut-signal',
      summary:
        'Fed Chair indicated the central bank is closely monitoring recent CPI data suggesting inflation may be easing faster than anticipated.',
      publishedAt: '2026-03-07T08:30:00Z',
    },
    {
      id: 'news-2',
      unifiedEventId: 'evt-4',
      source: 'reddit',
      title: 'Bitcoin whale activity surges as BTC approaches $120K',
      url: 'https://reddit.com/r/CryptoCurrency/btc-whale-activity',
      summary:
        'On-chain data shows significant whale accumulation over the past 72 hours.',
      publishedAt: '2026-03-06T22:15:00Z',
      subreddit: 'CryptoCurrency',
      score: 2_430,
    },
    {
      id: 'news-3',
      unifiedEventId: 'evt-3',
      source: 'google_news',
      title: 'OpenAI reportedly in final testing phase for GPT-5',
      url: 'https://theverge.com/openai-gpt5-testing',
      summary:
        'Sources close to OpenAI indicate GPT-5 red-team testing is nearing completion with a potential Q2 launch window.',
      publishedAt: '2026-03-06T14:45:00Z',
    },
    {
      id: 'news-4',
      unifiedEventId: 'evt-9',
      source: 'google_news',
      title: 'Supreme Court to hear TikTok ban appeal in April',
      url: 'https://nytimes.com/tiktok-scotus-appeal',
      summary:
        'The US Supreme Court has agreed to hear oral arguments on the constitutionality of the TikTok ban legislation.',
      publishedAt: '2026-03-05T18:00:00Z',
    },
    {
      id: 'news-5',
      unifiedEventId: 'evt-1',
      source: 'reddit',
      title: 'Early 2028 polling shows tight race between top candidates',
      url: 'https://reddit.com/r/PredictionMarkets/2028-polling',
      summary:
        'New polls from key swing states reveal a highly competitive landscape for the 2028 presidential election.',
      publishedAt: '2026-03-05T10:30:00Z',
      subreddit: 'PredictionMarkets',
      score: 1_870,
    },
  ];
}

// ---------------------------------------------------------------------------
// Price Histories (7 days, hourly data points)
// ---------------------------------------------------------------------------

function generateHourlyPoints(
  baseProbability: number,
  volatility: number,
  days: number
): { timestamp: string; probability: number; volume24h?: number }[] {
  const points: { timestamp: string; probability: number; volume24h?: number }[] = [];
  const now = Date.now();
  const hoursTotal = days * 24;

  let prob = baseProbability - volatility * 2; // start a bit lower

  for (let i = 0; i < hoursTotal; i++) {
    const timestamp = new Date(now - (hoursTotal - i) * 3600_000).toISOString();
    // random walk with drift toward baseProbability
    const drift = (baseProbability - prob) * 0.02;
    const noise = (Math.random() - 0.5) * volatility;
    prob = Math.max(0.01, Math.min(0.99, prob + drift + noise));
    points.push({
      timestamp,
      probability: Math.round(prob * 1000) / 1000,
      volume24h: Math.round(50_000 + Math.random() * 200_000),
    });
  }

  return points;
}

export function getDemoPriceHistories(eventSlug?: string): PriceHistory[] {
  // Return price histories for the first event by default, or the specified one
  const comparisons = getDemoComparisons();
  const event = eventSlug
    ? comparisons.find((c) => c.slug === eventSlug)
    : comparisons[0];

  if (!event) return [];

  return event.platformData.map((pd) => ({
    marketId: `${event.eventId}-${pd.platform}`,
    platformId: pd.platform,
    points: generateHourlyPoints(pd.probability, 0.015, 7),
  }));
}
