-- ============================================
-- SourcingHub Database Schema
-- Supabase PostgreSQL
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. Users Table (Clerk 연동용)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 기존 테이블이 있는 경우 컬럼 추가/변경
DO $$
BEGIN
  -- clerk_id를 clerk_user_id로 변경 (기존 컬럼이 있는 경우)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'clerk_id'
  ) THEN
    ALTER TABLE users RENAME COLUMN clerk_id TO clerk_user_id;
  END IF;
  
  -- clerk_user_id 컬럼이 없으면 추가 (제약조건은 나중에 추가)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'clerk_user_id'
  ) THEN
    ALTER TABLE users ADD COLUMN clerk_user_id TEXT;
    -- UNIQUE 제약조건 추가 (기존 데이터가 없는 경우에만)
    BEGIN
      ALTER TABLE users ADD CONSTRAINT users_clerk_user_id_key UNIQUE (clerk_user_id);
    EXCEPTION WHEN others THEN
      -- 제약조건 추가 실패 시 무시 (이미 존재하거나 데이터 문제)
      NULL;
    END;
  END IF;
  
  -- email 컬럼이 없으면 추가
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'email'
  ) THEN
    ALTER TABLE users ADD COLUMN email TEXT;
  END IF;
  
  -- full_name 컬럼이 없으면 추가 (기존 name 컬럼이 있으면 그것을 full_name으로 변경)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'name'
  ) THEN
    ALTER TABLE users RENAME COLUMN name TO full_name;
  ELSIF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'full_name'
  ) THEN
    ALTER TABLE users ADD COLUMN full_name TEXT;
  END IF;
  
  -- updated_at 컬럼이 없으면 추가
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE users ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
  END IF;
END $$;

-- 인덱스 생성 (컬럼이 존재하는 경우에만, DO 블록 밖에서 실행)
DO $$
BEGIN
  -- clerk_user_id 인덱스 생성
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'clerk_user_id'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' AND tablename = 'users' AND indexname = 'idx_users_clerk_id'
  ) THEN
    CREATE INDEX idx_users_clerk_id ON users(clerk_user_id);
  END IF;
  
  -- email 인덱스 생성 (email 컬럼이 확실히 존재하는지 다시 확인)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'email'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' AND tablename = 'users' AND indexname = 'idx_users_email'
  ) THEN
    BEGIN
      CREATE INDEX idx_users_email ON users(email);
    EXCEPTION WHEN others THEN
      -- email 컬럼이 없거나 다른 오류가 발생하면 인덱스 생성 건너뛰기
      -- (오류 코드 42703: undefined_column 포함)
      NULL;
    END;
  END IF;
END $$;

-- ============================================
-- 2. Poizon Products Cache
-- ============================================
CREATE TABLE IF NOT EXISTS poizon_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku TEXT UNIQUE NOT NULL,
  global_sku_id BIGINT,
  product_name TEXT NOT NULL,
  product_name_en TEXT,
  brand TEXT,
  category TEXT,
  lowest_bid_price DECIMAL(10, 2),
  currency TEXT DEFAULT 'CNY',
  sales_volume INTEGER DEFAULT 0,
  bid_count INTEGER DEFAULT 0,
  image_url TEXT,
  release_date DATE,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_poizon_sku ON poizon_products(sku);
CREATE INDEX IF NOT EXISTS idx_poizon_brand ON poizon_products(brand);
CREATE INDEX IF NOT EXISTS idx_poizon_global_sku_id ON poizon_products(global_sku_id);
CREATE INDEX IF NOT EXISTS idx_poizon_last_updated ON poizon_products(last_updated);

-- ============================================
-- 3. Naver Shopping Cache
-- ============================================
CREATE TABLE IF NOT EXISTS naver_shopping_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku TEXT NOT NULL,
  title TEXT NOT NULL,
  price INTEGER NOT NULL,
  shop_name TEXT,
  product_url TEXT,
  image_url TEXT,
  rank INTEGER,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_naver_sku ON naver_shopping_products(sku);
CREATE INDEX IF NOT EXISTS idx_naver_price ON naver_shopping_products(price);
CREATE INDEX IF NOT EXISTS idx_naver_last_updated ON naver_shopping_products(last_updated);

-- ============================================
-- 4. Exchange Rates
-- ============================================
CREATE TABLE IF NOT EXISTS exchange_rates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_currency TEXT NOT NULL DEFAULT 'CNY',
  to_currency TEXT NOT NULL DEFAULT 'KRW',
  rate DECIMAL(10, 4) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(from_currency, to_currency, date)
);

CREATE INDEX IF NOT EXISTS idx_exchange_date ON exchange_rates(date DESC);

-- ============================================
-- 5. Price Comparisons (검색 기록 및 비교 결과)
-- ============================================
CREATE TABLE IF NOT EXISTS price_comparisons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  poizon_price DECIMAL(10, 2),
  poizon_price_krw INTEGER,
  naver_lowest_price INTEGER,
  profit_margin INTEGER,
  profit_rate DECIMAL(5, 2),
  exchange_rate DECIMAL(10, 4),
  recommended BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comparison_user ON price_comparisons(user_id);
CREATE INDEX IF NOT EXISTS idx_comparison_sku ON price_comparisons(sku);
CREATE INDEX IF NOT EXISTS idx_comparison_created ON price_comparisons(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comparison_profit_rate ON price_comparisons(profit_rate DESC);

-- ============================================
-- 6. Poizon Biddings (입찰 내역)
-- ============================================
CREATE TABLE IF NOT EXISTS poizon_biddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  seller_bidding_no TEXT UNIQUE NOT NULL,
  global_sku_id BIGINT NOT NULL,
  sku_id BIGINT,
  sku TEXT NOT NULL,
  product_name TEXT,
  price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER DEFAULT 1,
  currency TEXT DEFAULT 'CNY',
  country_code TEXT DEFAULT 'CN',
  delivery_country_code TEXT DEFAULT 'CN',
  bidding_type INTEGER DEFAULT 20,
  trade_status INTEGER,
  trade_status_text TEXT,
  effective_time TIMESTAMPTZ,
  create_time TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bidding_user ON poizon_biddings(user_id);
CREATE INDEX IF NOT EXISTS idx_bidding_seller_no ON poizon_biddings(seller_bidding_no);
CREATE INDEX IF NOT EXISTS idx_bidding_sku ON poizon_biddings(sku);
CREATE INDEX IF NOT EXISTS idx_bidding_status ON poizon_biddings(trade_status);
CREATE INDEX IF NOT EXISTS idx_bidding_created ON poizon_biddings(created_at DESC);

-- ============================================
-- 7. Favorites (즐겨찾기) - Phase 2
-- ============================================
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  product_name TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, sku)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_sku ON favorites(sku);

-- ============================================
-- 8. Search History (검색 기록) - Phase 2
-- ============================================
CREATE TABLE IF NOT EXISTS search_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  search_type TEXT NOT NULL, -- 'sku' or 'brand'
  results_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_search_user ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_created ON search_history(created_at DESC);

-- ============================================
-- 9. Price History (가격 추이) - Phase 2
-- ============================================
CREATE TABLE IF NOT EXISTS price_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku TEXT NOT NULL,
  source TEXT NOT NULL, -- 'poizon' or 'naver'
  price DECIMAL(10, 2) NOT NULL,
  currency TEXT DEFAULT 'CNY',
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_history_sku ON price_history(sku);
CREATE INDEX IF NOT EXISTS idx_price_history_source ON price_history(source);
CREATE INDEX IF NOT EXISTS idx_price_history_recorded ON price_history(recorded_at DESC);

-- ============================================
-- Triggers for updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_biddings_updated_at ON poizon_biddings;
CREATE TRIGGER update_biddings_updated_at
  BEFORE UPDATE ON poizon_biddings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Row Level Security (RLS) 설정
-- ============================================

-- Users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own data" ON users;
CREATE POLICY "Users can view own data"
  ON users FOR SELECT
  USING (auth.uid()::text = clerk_user_id);

DROP POLICY IF EXISTS "Users can update own data" ON users;
CREATE POLICY "Users can update own data"
  ON users FOR UPDATE
  USING (auth.uid()::text = clerk_user_id);

-- Price Comparisons
ALTER TABLE price_comparisons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own comparisons" ON price_comparisons;
CREATE POLICY "Users can view own comparisons"
  ON price_comparisons FOR SELECT
  USING (auth.uid()::text = (SELECT clerk_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can insert own comparisons" ON price_comparisons;
CREATE POLICY "Users can insert own comparisons"
  ON price_comparisons FOR INSERT
  WITH CHECK (auth.uid()::text = (SELECT clerk_user_id FROM users WHERE id = user_id));

-- Poizon Biddings
ALTER TABLE poizon_biddings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own biddings" ON poizon_biddings;
CREATE POLICY "Users can view own biddings"
  ON poizon_biddings FOR SELECT
  USING (auth.uid()::text = (SELECT clerk_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can insert own biddings" ON poizon_biddings;
CREATE POLICY "Users can insert own biddings"
  ON poizon_biddings FOR INSERT
  WITH CHECK (auth.uid()::text = (SELECT clerk_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can update own biddings" ON poizon_biddings;
CREATE POLICY "Users can update own biddings"
  ON poizon_biddings FOR UPDATE
  USING (auth.uid()::text = (SELECT clerk_user_id FROM users WHERE id = user_id));

-- Favorites
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own favorites" ON favorites;
CREATE POLICY "Users can manage own favorites"
  ON favorites FOR ALL
  USING (auth.uid()::text = (SELECT clerk_user_id FROM users WHERE id = user_id));

-- Search History
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own search history" ON search_history;
CREATE POLICY "Users can view own search history"
  ON search_history FOR ALL
  USING (auth.uid()::text = (SELECT clerk_user_id FROM users WHERE id = user_id));

-- ============================================
-- Useful Views
-- ============================================

-- View: Latest Exchange Rate
CREATE OR REPLACE VIEW latest_exchange_rate AS
SELECT *
FROM exchange_rates
WHERE date = (SELECT MAX(date) FROM exchange_rates)
LIMIT 1;

-- View: Active Biddings Summary
-- email 컬럼이 있는 경우에만 뷰 생성
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'email'
  ) THEN
    EXECUTE '
      CREATE OR REPLACE VIEW active_biddings_summary AS
      SELECT 
        u.clerk_user_id,
        u.email,
        COUNT(*) as total_biddings,
        SUM(CASE WHEN pb.trade_status = 2 THEN 1 ELSE 0 END) as active_biddings,
        SUM(pb.price * pb.quantity) as total_bid_amount
      FROM users u
      LEFT JOIN poizon_biddings pb ON u.id = pb.user_id
      WHERE pb.cancelled_at IS NULL
      GROUP BY u.id, u.clerk_user_id, u.email';
  ELSE
    EXECUTE '
      CREATE OR REPLACE VIEW active_biddings_summary AS
      SELECT 
        u.clerk_user_id,
        NULL::TEXT as email,
        COUNT(*) as total_biddings,
        SUM(CASE WHEN pb.trade_status = 2 THEN 1 ELSE 0 END) as active_biddings,
        SUM(pb.price * pb.quantity) as total_bid_amount
      FROM users u
      LEFT JOIN poizon_biddings pb ON u.id = pb.user_id
      WHERE pb.cancelled_at IS NULL
      GROUP BY u.id, u.clerk_user_id';
  END IF;
END $$;

-- ============================================
-- Sample Data (for testing)
-- ============================================

-- Insert sample exchange rate
INSERT INTO exchange_rates (from_currency, to_currency, rate, date)
VALUES ('CNY', 'KRW', 200.0, CURRENT_DATE)
ON CONFLICT (from_currency, to_currency, date) DO NOTHING;

-- ============================================
-- Functions
-- ============================================

-- Function: Clean old cache data (older than 24 hours)
CREATE OR REPLACE FUNCTION clean_old_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM poizon_products WHERE last_updated < NOW() - INTERVAL '24 hours';
  DELETE FROM naver_shopping_products WHERE last_updated < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Function: Get profit opportunities (high margin products)
CREATE OR REPLACE FUNCTION get_profit_opportunities(min_profit_rate DECIMAL DEFAULT 20.0)
RETURNS TABLE (
  sku TEXT,
  product_name TEXT,
  poizon_price DECIMAL,
  naver_price INTEGER,
  profit_margin INTEGER,
  profit_rate DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pp.sku,
    pp.product_name,
    pp.lowest_bid_price,
    MIN(nsp.price),
    (MIN(nsp.price) - (pp.lowest_bid_price * (SELECT rate FROM latest_exchange_rate)))::INTEGER,
    ((MIN(nsp.price) - (pp.lowest_bid_price * (SELECT rate FROM latest_exchange_rate))) / MIN(nsp.price) * 100)::DECIMAL(5,2)
  FROM poizon_products pp
  JOIN naver_shopping_products nsp ON pp.sku = nsp.sku
  GROUP BY pp.sku, pp.product_name, pp.lowest_bid_price
  HAVING ((MIN(nsp.price) - (pp.lowest_bid_price * (SELECT rate FROM latest_exchange_rate))) / MIN(nsp.price) * 100) >= min_profit_rate
  ORDER BY profit_rate DESC;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Comments
-- ============================================
COMMENT ON TABLE users IS '사용자 정보 (Clerk 연동)';
COMMENT ON TABLE poizon_products IS '포이즌 상품 캐시 (24시간)';
COMMENT ON TABLE naver_shopping_products IS '네이버 쇼핑 상품 캐시 (24시간)';
COMMENT ON TABLE exchange_rates IS '환율 정보 (CNY -> KRW)';
COMMENT ON TABLE price_comparisons IS '가격 비교 기록 및 결과';
COMMENT ON TABLE poizon_biddings IS '포이즌 입찰 내역';
COMMENT ON TABLE favorites IS '즐겨찾기 (Phase 2)';
COMMENT ON TABLE search_history IS '검색 기록 (Phase 2)';
COMMENT ON TABLE price_history IS '가격 추이 데이터 (Phase 2)';

-- ============================================
-- End of Schema
-- ============================================