-- Universal Prediction Market Index Database Schema
-- This schema supports comprehensive market tracking, historical data, and performance analysis

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable full-text search
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Markets table - Core market information
CREATE TABLE markets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id VARCHAR(255) NOT NULL, -- Platform-specific ID
    platform VARCHAR(50) NOT NULL, -- 'polymarket', 'kalshi', 'manifold', 'zephyr'
    title TEXT NOT NULL,
    description TEXT,
    category VARCHAR(100), -- 'politics', 'sports', 'crypto', 'entertainment', etc.
    subcategory VARCHAR(100), -- 'presidential', 'tennis', 'bitcoin', etc.
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'resolved', 'closed', 'cancelled'
    outcome_type VARCHAR(20) DEFAULT 'binary', -- 'binary', 'multi', 'series'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    close_time TIMESTAMP WITH TIME ZONE,
    url TEXT,
    
    -- Search vector for full-text search
    search_vector TSVECTOR,
    
    -- Constraints
    CONSTRAINT unique_platform_market UNIQUE(platform, external_id),
    CONSTRAINT valid_status CHECK (status IN ('active', 'resolved', 'closed', 'cancelled')),
    CONSTRAINT valid_outcome_type CHECK (outcome_type IN ('binary', 'multi', 'series'))
);

-- Market outcomes table - For binary and multi-outcome markets
CREATE TABLE market_outcomes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market_id UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    outcome_name VARCHAR(100) NOT NULL, -- 'Yes', 'No', 'Player1', 'Player2', etc.
    outcome_order INTEGER DEFAULT 0, -- Order for display
    is_winning_outcome BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_market_outcome UNIQUE(market_id, outcome_name)
);

-- Market performance table - Historical price and volume data
CREATE TABLE market_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market_id UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    yes_price DECIMAL(5,2), -- Percentage 0-100
    no_price DECIMAL(5,2), -- Percentage 0-100
    volume_24h DECIMAL(20,8),
    volume_total DECIMAL(20,8),
    liquidity DECIMAL(20,8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_market_timestamp UNIQUE(market_id, timestamp)
);

-- Platform performance table - CAPS scoring data
CREATE TABLE platform_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform VARCHAR(50) NOT NULL,
    period_start DATE NOT NULL, -- Weekly/Monthly periods
    period_end DATE NOT NULL,
    total_markets INTEGER DEFAULT 0,
    resolved_markets INTEGER DEFAULT 0,
    correct_predictions INTEGER DEFAULT 0,
    incorrect_predictions INTEGER DEFAULT 0,
    total_volume DECIMAL(20,8) DEFAULT 0,
    average_conviction DECIMAL(5,2) DEFAULT 0,
    caps_score DECIMAL(5,2) DEFAULT 0, -- Conviction-Adjusted Prediction Score
    consistency_bonus DECIMAL(5,2) DEFAULT 0,
    volume_bonus DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_platform_period UNIQUE(platform, period_start, period_end)
);

-- Market matches table - Links similar markets across platforms
CREATE TABLE market_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market_id_1 UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    market_id_2 UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    confidence_score DECIMAL(3,2) NOT NULL, -- 0.00-1.00
    match_type VARCHAR(20) NOT NULL, -- 'exact', 'fuzzy', 'semantic', 'manual'
    is_arbitrage_opportunity BOOLEAN DEFAULT FALSE,
    price_difference DECIMAL(5,2), -- Percentage difference
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_market_match UNIQUE(market_id_1, market_id_2),
    CONSTRAINT different_markets CHECK (market_id_1 != market_id_2),
    CONSTRAINT valid_confidence CHECK (confidence_score >= 0 AND confidence_score <= 1)
);

-- Market categories table - For better organization and filtering
CREATE TABLE market_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_id UUID REFERENCES market_categories(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_markets_platform ON markets(platform);
CREATE INDEX idx_markets_status ON markets(status);
CREATE INDEX idx_markets_category ON markets(category);
CREATE INDEX idx_markets_created_at ON markets(created_at);
CREATE INDEX idx_markets_resolved_at ON markets(resolved_at);
CREATE INDEX idx_markets_search_vector ON markets USING GIN(search_vector);

CREATE INDEX idx_market_performance_market_id ON market_performance(market_id);
CREATE INDEX idx_market_performance_timestamp ON market_performance(timestamp);
CREATE INDEX idx_market_performance_market_timestamp ON market_performance(market_id, timestamp);

CREATE INDEX idx_platform_performance_platform ON platform_performance(platform);
CREATE INDEX idx_platform_performance_period ON platform_performance(period_start, period_end);
CREATE INDEX idx_platform_performance_caps ON platform_performance(caps_score);

CREATE INDEX idx_market_matches_market_1 ON market_matches(market_id_1);
CREATE INDEX idx_market_matches_market_2 ON market_matches(market_id_2);
CREATE INDEX idx_market_matches_confidence ON market_matches(confidence_score);
CREATE INDEX idx_market_matches_arbitrage ON market_matches(is_arbitrage_opportunity);

-- Full-text search trigger
CREATE OR REPLACE FUNCTION update_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.category, '')), 'C') ||
        setweight(to_tsvector('english', COALESCE(NEW.subcategory, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER markets_search_vector_update
    BEFORE INSERT OR UPDATE ON markets
    FOR EACH ROW
    EXECUTE FUNCTION update_search_vector();

-- Updated timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_markets_updated_at
    BEFORE UPDATE ON markets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_platform_performance_updated_at
    BEFORE UPDATE ON platform_performance
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_market_matches_updated_at
    BEFORE UPDATE ON market_matches
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert some default categories
INSERT INTO market_categories (name, description) VALUES
('Politics', 'Political events, elections, and government decisions'),
('Sports', 'Sports events, tournaments, and athletic competitions'),
('Cryptocurrency', 'Cryptocurrency prices, blockchain events, and DeFi'),
('Entertainment', 'Movies, TV shows, music, and celebrity events'),
('Technology', 'Tech company events, product launches, and industry news'),
('Finance', 'Stock markets, economic indicators, and financial events'),
('World Events', 'International news, conflicts, and global events'),
('Science', 'Scientific discoveries, research, and academic events');

-- Insert subcategories
INSERT INTO market_categories (name, description, parent_id) VALUES
('Presidential Elections', 'US Presidential elections and related events', (SELECT id FROM market_categories WHERE name = 'Politics')),
('Tennis', 'Tennis tournaments and matches', (SELECT id FROM market_categories WHERE name = 'Sports')),
('Bitcoin', 'Bitcoin price predictions and events', (SELECT id FROM market_categories WHERE name = 'Cryptocurrency')),
('Ethereum', 'Ethereum price predictions and events', (SELECT id FROM market_categories WHERE name = 'Cryptocurrency')),
('Movies', 'Movie box office predictions and awards', (SELECT id FROM market_categories WHERE name = 'Entertainment')),
('Tech Companies', 'Major tech company events and announcements', (SELECT id FROM market_categories WHERE name = 'Technology'));
