-- ==========================================
-- OddsLens 초기 DB 스키마
-- ==========================================

-- 1. 플랫폼 정보
CREATE TABLE platforms (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  base_url    TEXT NOT NULL,
  has_cors    BOOLEAN DEFAULT false,
  rate_limit  INTEGER,
  created_at  TIMESTAMPTZ DEFAULT now()
);

INSERT INTO platforms (id, name, base_url, has_cors, rate_limit) VALUES
  ('polymarket', 'Polymarket',  'https://gamma-api.polymarket.com',            false, NULL),
  ('manifold',   'Manifold',    'https://api.manifold.markets/v0',             true,  1000),
  ('metaculus',  'Metaculus',   'https://www.metaculus.com/api2',              false, NULL),
  ('kalshi',     'Kalshi',      'https://trading-api.kalshi.com/trade-api/v2', false, 100);

-- 2. 통합 이벤트 (크로스플랫폼 매칭 허브)
CREATE TABLE unified_events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  slug            TEXT UNIQUE NOT NULL,
  category        TEXT NOT NULL,
  subcategory     TEXT,
  description     TEXT,
  resolution_date TIMESTAMPTZ,
  tags            TEXT[] DEFAULT '{}',
  match_keywords  TEXT[] DEFAULT '{}',
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_unified_events_category ON unified_events(category);
CREATE INDEX idx_unified_events_active ON unified_events(is_active);
CREATE INDEX idx_unified_events_tags ON unified_events USING GIN(tags);

-- 3. 개별 마켓 (각 플랫폼 원본)
CREATE TABLE markets (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform_id       TEXT NOT NULL REFERENCES platforms(id),
  platform_market_id TEXT NOT NULL,
  unified_event_id  UUID REFERENCES unified_events(id),

  title             TEXT NOT NULL,
  description       TEXT,
  url               TEXT NOT NULL,

  probability       DECIMAL(5,4),
  volume            DECIMAL(18,2),
  liquidity         DECIMAL(18,2),

  status            TEXT DEFAULT 'open' CHECK (status IN ('open', 'closed', 'resolved')),
  resolution        TEXT CHECK (resolution IN ('yes', 'no', 'partial', 'cancelled', NULL)),

  open_date         TIMESTAMPTZ,
  close_date        TIMESTAMPTZ,
  resolved_date     TIMESTAMPTZ,

  raw_data          JSONB DEFAULT '{}',

  last_synced_at    TIMESTAMPTZ DEFAULT now(),
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now(),

  UNIQUE(platform_id, platform_market_id)
);

CREATE INDEX idx_markets_platform ON markets(platform_id);
CREATE INDEX idx_markets_unified_event ON markets(unified_event_id);
CREATE INDEX idx_markets_status ON markets(status);
CREATE INDEX idx_markets_last_synced ON markets(last_synced_at);

-- 4. 확률 시계열
CREATE TABLE price_history (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  market_id   UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
  probability DECIMAL(5,4) NOT NULL,
  volume_24h  DECIMAL(18,2),
  timestamp   TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(market_id, timestamp)
);

CREATE INDEX idx_price_history_market_time ON price_history(market_id, timestamp DESC);

-- 5. 뉴스 아이템
CREATE TABLE news_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unified_event_id  UUID REFERENCES unified_events(id),
  source            TEXT NOT NULL,
  title             TEXT NOT NULL,
  url               TEXT NOT NULL UNIQUE,
  summary           TEXT,
  published_at      TIMESTAMPTZ,
  raw_data          JSONB DEFAULT '{}',
  created_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_news_event ON news_items(unified_event_id);
CREATE INDEX idx_news_published ON news_items(published_at DESC);

-- 6. 크로스플랫폼 비교 뷰
CREATE VIEW v_cross_platform_comparison AS
SELECT
  ue.id AS event_id,
  ue.title AS event_title,
  ue.slug,
  ue.category,
  ue.resolution_date,
  jsonb_agg(
    jsonb_build_object(
      'platform', m.platform_id,
      'probability', m.probability,
      'volume', m.volume,
      'volume24h', COALESCE((m.raw_data->>'volume24h')::decimal, 0),
      'url', m.url,
      'lastSynced', m.last_synced_at
    ) ORDER BY m.platform_id
  ) AS platform_data,
  COUNT(DISTINCT m.platform_id) AS platform_count,
  MAX(m.probability) - MIN(m.probability) AS probability_spread,
  AVG(m.probability) AS avg_probability
FROM unified_events ue
JOIN markets m ON m.unified_event_id = ue.id
WHERE m.status = 'open' AND ue.is_active = true
GROUP BY ue.id, ue.title, ue.slug, ue.category, ue.resolution_date;

-- 7. RLS 정책 (읽기 공개)
ALTER TABLE platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE unified_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON platforms FOR SELECT USING (true);
CREATE POLICY "Allow public read" ON unified_events FOR SELECT USING (true);
CREATE POLICY "Allow public read" ON markets FOR SELECT USING (true);
CREATE POLICY "Allow public read" ON price_history FOR SELECT USING (true);
CREATE POLICY "Allow public read" ON news_items FOR SELECT USING (true);
