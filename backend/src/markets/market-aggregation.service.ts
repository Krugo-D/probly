import { Injectable, Logger } from '@nestjs/common';
import { KalshiService, PlatformMarket } from '../platforms/kalshi.service';
import { PolymarketService } from '../platforms/polymarket.service';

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
    kalshi: { seriesTicker: string; targetPrice: number };
    polymarket: { eventSlug: string; targetPrice: number };
  };
}

@Injectable()
export class MarketAggregationService {
  private readonly logger = new Logger(MarketAggregationService.name);
  private cachedMarkets: Market[] = [];
  private lastUpdate: Date | null = null;

  constructor(
    private readonly kalshiService: KalshiService,
    private readonly polymarketService: PolymarketService,
  ) {}

  // Manual market mappings - this is where you'll add new markets
  private readonly marketMappings: ManualMarketMapping[] = [
    {
      id: 'bitcoin-150k-2025',
      title: 'Bitcoin >$150k in 2025',
      description: 'Will Bitcoin reach above $150,000 in 2025?',
      platforms: {
        kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 150000 },
        polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 150000 },
      },
    },
  ];

  async updateMarkets(): Promise<void> {
    try {
      this.logger.log(`Starting market update for ${this.marketMappings.length} configured markets...`);

      const markets: Market[] = [];

      for (const mapping of this.marketMappings) {
        this.logger.log(`Processing market: ${mapping.title}`);
        const market = await this.aggregateMarket(mapping);
        if (market) {
          markets.push(market);
          this.logger.log(`Successfully aggregated market: ${market.title} with ${market.platforms.length} platforms`);
        } else {
          this.logger.warn(`Failed to aggregate market: ${mapping.title}`);
        }
      }

      this.cachedMarkets = markets;
      this.lastUpdate = new Date();

      this.logger.log(`Market update completed. ${markets.length} markets available.`);
    } catch (error) {
      this.logger.error('Failed to update markets:', error.message);
      throw error;
    }
  }

  private async aggregateMarket(mapping: ManualMarketMapping): Promise<Market | null> {
    try {
      this.logger.log(`Fetching Kalshi market in series ${mapping.platforms.kalshi.seriesTicker} for price $${mapping.platforms.kalshi.targetPrice}`);
      const kalshiMarket = await this.kalshiService.findMarketByPriceThreshold(
        mapping.platforms.kalshi.seriesTicker,
        mapping.platforms.kalshi.targetPrice
      );

      this.logger.log(`Fetching Polymarket event ${mapping.platforms.polymarket.eventSlug} for price $${mapping.platforms.polymarket.targetPrice}`);
      const polymarketMarket = await this.polymarketService.findMarketByPriceThreshold(
        mapping.platforms.polymarket.eventSlug,
        mapping.platforms.polymarket.targetPrice
      );

      const platforms: PlatformMarket[] = [];
      if (kalshiMarket) {
        platforms.push(kalshiMarket);
        this.logger.log(`Kalshi market loaded: ${kalshiMarket.title} - Yes: ${kalshiMarket.yesPrice}¢, No: ${kalshiMarket.noPrice}¢, Volume: ${kalshiMarket.volume}`);
      }
      if (polymarketMarket) {
        platforms.push(polymarketMarket);
        this.logger.log(`Polymarket market loaded: ${polymarketMarket.title} - Yes: ${polymarketMarket.yesPrice}¢, No: ${polymarketMarket.noPrice}¢, Volume: ${polymarketMarket.volume}`);
      }

      if (platforms.length === 0) {
        this.logger.warn(`No platform data available for market: ${mapping.title}`);
        return null;
      }

      const bestYesOdds = platforms.reduce((best, current) =>
        current.yesPrice > best.yesPrice ? current : best
      );

      const bestNoOdds = platforms.reduce((best, current) =>
        current.noPrice > best.noPrice ? current : best
      );

      const totalVolume = platforms.reduce((sum, platform) => sum + platform.volume, 0);

      return {
        id: mapping.id,
        title: mapping.title,
        description: mapping.description,
        platforms,
        bestYesOdds,
        bestNoOdds,
        totalVolume,
      };
    } catch (error) {
      this.logger.error(`Failed to aggregate market ${mapping.id}:`, error.message);
      return null;
    }
  }

  getMarkets(): Market[] {
    return this.cachedMarkets;
  }

  getMarket(id: string): Market | undefined {
    return this.cachedMarkets.find(market => market.id === id);
  }

  getLastUpdate(): Date | null {
    return this.lastUpdate;
  }
}
