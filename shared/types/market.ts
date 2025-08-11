export interface PlatformMarket {
  id: string;
  title: string;
  yesPrice: number; // in cents
  noPrice: number; // in cents
  volume: number;
  platform: string;
  url: string;
  lastUpdated: Date;
}

export interface Market {
  id: string;
  title: string;
  description: string;
  platforms: PlatformMarket[];
  bestYesOdds: PlatformMarket;
  bestNoOdds: PlatformMarket;
  totalVolume: number;
}

export interface ManualMarketMapping {
  id: string;
  title: string;
  description: string;
  platforms: {
    kalshi: { marketId: string; seriesId?: string };
    polymarket: { marketId: string; eventId?: string };
  };
}

export interface KalshiMarketResponse {
  market: {
    ticker: string;
    title: string;
    yes_price: number;
    volume: number;
    status: string;
  };
}

export interface PolymarketMarketResponse {
  id: number;
  slug: string;
  title: string;
  volume: number;
  active: boolean;
  // Note: Polymarket might have different price structure
  // We'll need to adapt this based on actual API response
}
