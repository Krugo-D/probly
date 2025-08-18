import { Injectable, Logger } from '@nestjs/common';
import { KalshiService, PlatformMarket } from '../platforms/kalshi.service';
import { ManifoldService } from '../platforms/manifold.service';
import { PolymarketService } from '../platforms/polymarket.service';
import { ZephyrService } from '../platforms/zephyr.service';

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
    kalshi?: { marketId: string }; // Direct market ID
    polymarket?: { marketId: string }; // Direct market slug
    manifold?: { marketId: string }; // Direct market ID
    zephyr?: { marketId: string }; // Direct market ID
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
    private readonly manifoldService: ManifoldService,
    private readonly zephyrService: ZephyrService,
  ) {}

  // Manual market mappings - this is where you'll add new markets
  // To add a new market:
  // 1. Find the specific market IDs on each platform (e.g., Kalshi ticker, Polymarket slug)
  // 2. Add a new mapping with those exact IDs
  // 3. The system will automatically fetch and update only these explicitly configured markets
  private readonly marketMappings: ManualMarketMapping[] = [
    {
      id: 'bitcoin-130k-2025',
      title: 'Bitcoin >$130k in 2025',
      description: 'Will Bitcoin reach $130,000 in 2025?',
      platforms: {

        manifold: { marketId: 'ONAgpzSqqz' },
        zephyr: { marketId: 'bitcoin-130k-2025' },
        polymarket: { marketId: 'will-bitcoin-reach-130000-by-december-31-2025-911-832' },
      },
    },
    {
      id: 'ukraine-ceasefire-2025',
      title: 'Ukraine-Russia Ceasefire in 2025',
      description: 'Will there be a ceasefire between Ukraine and Russia in 2025?',
      platforms: {
        polymarket: { marketId: 'russia-x-ukraine-ceasefire-in-2025' },
        zephyr: { marketId: 'ukraine-russia-ceasefire-2025' },
        // manifold: { marketId: 'hcSQssEN0S' }, // Too specific - October 15 deadline
      },
    },
    // To add more markets:
    // 1. Find the specific market ID on each platform (e.g., Kalshi ticker, Polymarket slug)
    // 2. Add a new mapping with those exact IDs
    // 3. The system will automatically fetch and update only these explicitly configured markets
    // 
    // Example:
    // {
    //   id: 'bitcoin-150k-2025',
    //   title: 'Bitcoin >$150k in 2025', 
    //   description: 'Will Bitcoin reach above $150,000 in 2025?',
    //   platforms: {
    //     kalshi: { marketId: 'SPECIFIC_KALSHI_TICKER' },
    //     polymarket: { marketId: 'specific-polymarket-slug' },
    //     manifold: { marketId: 'ManifoldMarketId' },
    //     zephyr: { marketId: 'zephyr-market-id' },
    //   },
    // },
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
      const platforms: PlatformMarket[] = [];

      // Fetch from each configured platform using direct market IDs
      if (mapping.platforms.kalshi) {
        this.logger.log(`Fetching Kalshi market: ${mapping.platforms.kalshi.marketId}`);
        const kalshiMarket = await this.kalshiService.fetchMarket(mapping.platforms.kalshi.marketId);
        if (kalshiMarket) {
          platforms.push(kalshiMarket);
          this.logger.log(`Kalshi market loaded: ${kalshiMarket.title} - Yes: ${kalshiMarket.yesPrice}¢, No: ${kalshiMarket.noPrice}¢`);
        }
      }

      if (mapping.platforms.polymarket) {
        this.logger.log(`Fetching Polymarket market: ${mapping.platforms.polymarket.marketId}`);
        const polymarketMarket = await this.polymarketService.fetchMarket(mapping.platforms.polymarket.marketId);
        if (polymarketMarket) {
          platforms.push(polymarketMarket);
          this.logger.log(`Polymarket market loaded: ${polymarketMarket.title} - Yes: ${polymarketMarket.yesPrice}¢, No: ${polymarketMarket.noPrice}¢`);
        }
      }

      if (mapping.platforms.manifold) {
        this.logger.log(`Fetching Manifold market: ${mapping.platforms.manifold.marketId}`);
        const manifoldMarket = await this.manifoldService.fetchMarket(mapping.platforms.manifold.marketId);
        if (manifoldMarket) {
          platforms.push(manifoldMarket);
          this.logger.log(`Manifold market loaded: ${manifoldMarket.title} - Yes: ${manifoldMarket.yesPrice}¢, No: ${manifoldMarket.noPrice}¢`);
        }
      }

      if (mapping.platforms.zephyr) {
        this.logger.log(`Fetching Zephyr market: ${mapping.platforms.zephyr.marketId}`);
        const zephyrMarket = await this.zephyrService.fetchMarket(mapping.platforms.zephyr.marketId);
        if (zephyrMarket) {
          platforms.push(zephyrMarket);
          this.logger.log(`Zephyr market loaded: ${zephyrMarket.title} - Yes: ${zephyrMarket.yesPrice}¢, No: ${zephyrMarket.noPrice}¢`);
        }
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
