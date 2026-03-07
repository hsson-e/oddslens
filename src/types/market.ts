export type PlatformId = 'polymarket' | 'manifold' | 'kalshi' | 'metaculus';

export type Category =
  | 'politics'
  | 'economics'
  | 'tech'
  | 'sports'
  | 'crypto'
  | 'science'
  | 'culture';

export interface Platform {
  id: PlatformId;
  name: string;
  baseUrl: string;
  hasCors: boolean;
  rateLimit: number | null;
  color: string;
}

export interface UnifiedEvent {
  id: string;
  title: string;
  slug: string;
  category: Category;
  subcategory?: string;
  description?: string;
  resolutionDate?: string;
  tags: string[];
  isActive: boolean;
  markets: Market[];
  probabilitySpread: number;
  avgProbability: number;
  platformCount: number;
}

export interface Market {
  id: string;
  platformId: PlatformId;
  platformMarketId: string;
  unifiedEventId?: string;
  title: string;
  url: string;
  probability: number;
  volume: number | null;
  volume24h: number | null;
  liquidity: number | null;
  status: 'open' | 'closed' | 'resolved';
  resolution?: string;
  closeDate?: string;
  lastSyncedAt: string;
}

export interface PricePoint {
  timestamp: string;
  probability: number;
  volume24h?: number;
}

export interface PriceHistory {
  marketId: string;
  platformId: PlatformId;
  points: PricePoint[];
}

export interface NewsItem {
  id: string;
  unifiedEventId?: string;
  source: 'google_news' | 'reddit';
  title: string;
  url: string;
  summary?: string;
  publishedAt: string;
  subreddit?: string;
  score?: number;
}

export interface CrossPlatformComparison {
  eventId: string;
  eventTitle: string;
  slug: string;
  category: Category;
  resolutionDate?: string;
  platformData: {
    platform: PlatformId;
    probability: number;
    volume: number | null;
    volume24h: number | null;
    url: string;
    lastSynced: string;
  }[];
  platformCount: number;
  probabilitySpread: number;
  avgProbability: number;
}

export const PLATFORMS: Record<PlatformId, Platform> = {
  polymarket: {
    id: 'polymarket',
    name: 'Polymarket',
    baseUrl: 'https://gamma-api.polymarket.com',
    hasCors: false,
    rateLimit: null,
    color: '#6366F1',
  },
  manifold: {
    id: 'manifold',
    name: 'Manifold',
    baseUrl: 'https://api.manifold.markets/v0',
    hasCors: true,
    rateLimit: 1000,
    color: '#8B5CF6',
  },
  kalshi: {
    id: 'kalshi',
    name: 'Kalshi',
    baseUrl: 'https://trading-api.kalshi.com/trade-api/v2',
    hasCors: false,
    rateLimit: 100,
    color: '#06B6D4',
  },
  metaculus: {
    id: 'metaculus',
    name: 'Metaculus',
    baseUrl: 'https://www.metaculus.com/api2',
    hasCors: false,
    rateLimit: null,
    color: '#F59E0B',
  },
};

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'politics', label: 'Politics' },
  { id: 'economics', label: 'Economics' },
  { id: 'tech', label: 'Tech & AI' },
  { id: 'sports', label: 'Sports' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'science', label: 'Science' },
  { id: 'culture', label: 'Culture' },
];
