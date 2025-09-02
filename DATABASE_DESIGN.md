# Probly Database Design - Universal Prediction Market Index

## Overview
Design for indexing EVERY prediction market on the planet with advanced search, matching, and performance tracking.

## Core Tables

### 1. Markets Table
```sql
CREATE TABLE markets (
  id UUID PRIMARY KEY,
  platform VARCHAR(50) NOT NULL, -- 'polymarket', 'kalshi', 'manifold', 'zephyr', etc.
  platform_market_id VARCHAR(255) NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  category VARCHAR(100), -- 'politics', 'sports', 'crypto', 'entertainment', 'war', etc.
  subcategory VARCHAR(100), -- 'elections', 'tennis', 'bitcoin', 'movies', etc.
  created_at TIMESTAMP,
  closes_at TIMESTAMP,
  resolved_at TIMESTAMP,
  is_resolved BOOLEAN DEFAULT FALSE,
  resolved_outcome VARCHAR(50), -- 'yes', 'no', 'other'
  total_volume DECIMAL(20,2),
  total_trades INTEGER,
  last_updated TIMESTAMP,
  created_by UUID, -- user who created the market
  tags TEXT[], -- array of tags for search
  search_vector TSVECTOR -- full-text search
);
```

### 2. Market Outcomes Table
```sql
CREATE TABLE market_outcomes (
  id UUID PRIMARY KEY,
  market_id UUID REFERENCES markets(id),
  outcome_name VARCHAR(100) NOT NULL, -- 'Yes', 'No', 'Trump', 'Biden', etc.
  current_price DECIMAL(5,2), -- in cents
  volume DECIMAL(20,2),
  trades INTEGER,
  last_updated TIMESTAMP
);
```

### 3. Market Matches Table (for similar markets)
```sql
CREATE TABLE market_matches (
  id UUID PRIMARY KEY,
  market_id_1 UUID REFERENCES markets(id),
  market_id_2 UUID REFERENCES markets(id),
  similarity_score DECIMAL(3,2), -- 0.0 to 1.0
  match_type VARCHAR(50), -- 'exact', 'similar', 'related'
  created_at TIMESTAMP,
  UNIQUE(market_id_1, market_id_2)
);
```

### 4. Platform Performance Table
```sql
CREATE TABLE platform_performance (
  id UUID PRIMARY KEY,
  platform VARCHAR(50) NOT NULL,
  total_markets INTEGER,
  resolved_markets INTEGER,
  correct_predictions INTEGER,
  weighted_score DECIMAL(5,2), -- our custom scoring algorithm
  last_updated TIMESTAMP
);
```

### 5. Market Performance Table
```sql
CREATE TABLE market_performance (
  id UUID PRIMARY KEY,
  market_id UUID REFERENCES markets(id),
  platform VARCHAR(50) NOT NULL,
  final_yes_price DECIMAL(5,2),
  final_no_price DECIMAL(5,2),
  was_correct BOOLEAN,
  conviction_penalty DECIMAL(5,2), -- penalty for high conviction wrong predictions
  performance_score DECIMAL(5,2), -- our custom algorithm
  resolved_at TIMESTAMP
);
```

## Indexes for Performance

```sql
-- Full-text search
CREATE INDEX idx_markets_search ON markets USING GIN(search_vector);

-- Category filtering
CREATE INDEX idx_markets_category ON markets(category, subcategory);

-- Platform filtering
CREATE INDEX idx_markets_platform ON markets(platform);

-- Date filtering
CREATE INDEX idx_markets_dates ON markets(created_at, closes_at, resolved_at);

-- Volume filtering
CREATE INDEX idx_markets_volume ON markets(total_volume);

-- Tags for search
CREATE INDEX idx_markets_tags ON markets USING GIN(tags);

-- Market matches
CREATE INDEX idx_market_matches ON market_matches(market_id_1, market_id_2, similarity_score);
```

## Search Vector Configuration

```sql
-- Update search vector on market changes
CREATE OR REPLACE FUNCTION update_search_vector() RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('english', NEW.title), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B') ||
    setweight(to_tsvector('english', array_to_string(NEW.tags, ' ')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_markets_search_vector
  BEFORE INSERT OR UPDATE ON markets
  FOR EACH ROW EXECUTE FUNCTION update_search_vector();
```

## Data Ingestion Strategy

### 1. Platform Crawlers
- **Polymarket**: API-based crawler
- **Kalshi**: API-based crawler  
- **Manifold**: API-based crawler
- **Zephyr**: API-based crawler
- **PredictIt**: Web scraping (if needed)
- **Betfair**: API-based crawler
- **New platforms**: Extensible architecture

### 2. Market Classification
- **AI-powered categorization** using market title/description
- **Manual tagging** for edge cases
- **Category hierarchy**: Politics > Elections > US Presidential > 2024

### 3. Similarity Matching
- **Fuzzy string matching** on titles
- **Semantic similarity** using embeddings
- **Manual matching** for complex cases
- **Confidence scoring** for match quality

## Performance Considerations

### 1. Caching Strategy
- **Redis cache** for frequently accessed data
- **Materialized views** for complex aggregations
- **CDN** for static market data

### 2. Scaling Strategy
- **Horizontal scaling** with read replicas
- **Sharding** by platform or date
- **Partitioning** by year/month for historical data

### 3. Update Frequency
- **Real-time** for active markets (every 30 seconds)
- **Hourly** for resolved markets
- **Daily** for performance calculations
