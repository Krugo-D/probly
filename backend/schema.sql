-- Database schema for Probly prediction market platform
-- Run this script in your PostgreSQL database to create the required tables

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create markets table
CREATE TABLE IF NOT EXISTS markets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id VARCHAR(255) NOT NULL,
    platform VARCHAR(50) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    outcome_type VARCHAR(20) DEFAULT 'binary',
    url TEXT,
    close_time TIMESTAMP,
    resolved_at TIMESTAMP,
    search_vector TSVECTOR,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(external_id, platform)
);

-- Create market_outcomes table
CREATE TABLE IF NOT EXISTS market_outcomes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market_id UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    outcome_name VARCHAR(100) NOT NULL,
    outcome_order INTEGER DEFAULT 0,
    is_winning_outcome BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(market_id, outcome_name)
);

-- Create market_performance table
CREATE TABLE IF NOT EXISTS market_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market_id UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    yes_price DECIMAL(10, 4),
    no_price DECIMAL(10, 4),
    volume_24h DECIMAL(20, 2),
    volume_total DECIMAL(20, 2),
    liquidity DECIMAL(20, 2)
);

-- Create platform_performance table
CREATE TABLE IF NOT EXISTS platform_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_markets INTEGER DEFAULT 0,
    active_markets INTEGER DEFAULT 0,
    resolved_markets INTEGER DEFAULT 0,
    accuracy_rate DECIMAL(5, 2),
    average_volume DECIMAL(20, 2),
    UNIQUE(platform, timestamp)
);

-- Create market_matches table
CREATE TABLE IF NOT EXISTS market_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market_id_1 UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    market_id_2 UUID NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
    similarity_score DECIMAL(5, 2),
    match_type VARCHAR(20) DEFAULT 'exact',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(market_id_1, market_id_2)
);

-- Create market_categories table
CREATE TABLE IF NOT EXISTS market_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id UUID REFERENCES market_categories(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_markets_platform ON markets(platform);
CREATE INDEX IF NOT EXISTS idx_markets_status ON markets(status);
CREATE INDEX IF NOT EXISTS idx_markets_category ON markets(category);
CREATE INDEX IF NOT EXISTS idx_markets_search_vector ON markets USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_markets_created_at ON markets(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_market_outcomes_market_id ON market_outcomes(market_id);
CREATE INDEX IF NOT EXISTS idx_market_outcomes_name ON market_outcomes(outcome_name);

CREATE INDEX IF NOT EXISTS idx_market_performance_market_id ON market_performance(market_id);
CREATE INDEX IF NOT EXISTS idx_market_performance_timestamp ON market_performance(timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_platform_performance_platform ON platform_performance(platform);
CREATE INDEX IF NOT EXISTS idx_platform_performance_timestamp ON platform_performance(timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_market_matches_market_1 ON market_matches(market_id_1);
CREATE INDEX IF NOT EXISTS idx_market_matches_market_2 ON market_matches(market_id_2);
CREATE INDEX IF NOT EXISTS idx_market_matches_similarity ON market_matches(similarity_score DESC);

-- Create trigger to update search_vector
CREATE OR REPLACE FUNCTION update_markets_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := to_tsvector('english', COALESCE(NEW.title, '') || ' ' || COALESCE(NEW.description, '') || ' ' || COALESCE(NEW.category, ''));
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_markets_search_vector
    BEFORE INSERT OR UPDATE ON markets
    FOR EACH ROW
    EXECUTE FUNCTION update_markets_search_vector();

-- Insert some default categories
INSERT INTO market_categories (name, description) VALUES
    ('Politics', 'Political events and elections'),
    ('Sports', 'Sports events and competitions'),
    ('Finance', 'Financial markets and economic events'),
    ('Technology', 'Technology and innovation'),
    ('Entertainment', 'Entertainment and media'),
    ('Weather', 'Weather and natural events'),
    ('Other', 'Miscellaneous events')
ON CONFLICT (name) DO NOTHING;
