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

interface PlatformMapping {
  marketId: string;
  type?: 'standard' | 'series' | 'multi-outcome'; // Type of market handling needed
  playerName?: string; // For series/multi-outcome markets, the specific player to extract
  priceThreshold?: number; // For price-based markets like Bitcoin thresholds
}

export interface ManualMarketMapping {
  id: string;
  title: string;
  description: string;
  platforms: {
    kalshi?: PlatformMapping;
    polymarket?: PlatformMapping;
    manifold?: PlatformMapping;
    zephyr?: PlatformMapping;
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
        polymarket: { marketId: 'will-bitcoin-reach-130000-by-december-31-2025-911-832' },
      },
    },
    {
      id: 'ukraine-ceasefire-2025',
      title: 'Ukraine-Russia Ceasefire in 2025',
      description: 'Will there be a ceasefire between Ukraine and Russia in 2025?',
      platforms: {
        polymarket: { marketId: 'russia-x-ukraine-ceasefire-in-2025' },
        zephyr: { marketId: '172-ukraine-and-russia-ceasefire-in-2025' }, // Real market: https://zephyr.digital/markets/view/172-ukraine-and-russia-ceasefire-in-2025/
        // manifold: { marketId: 'hcSQssEN0S' }, // Too specific - October 15 deadline
      },
    },
    {
      id: 'sinner-us-open-2025',
      title: 'Jannik Sinner Wins 2025 US Open',
      description: 'Will Jannik Sinner win the 2025 US Open Men\'s Singles tournament?',
      platforms: {
        // kalshi: { marketId: 'kxusomensingles', type: 'series', playerName: 'Jannik Sinner' }, // TODO: Find correct series ticker - current one returns empty markets
        zephyr: { marketId: '428-will-jannik-sinner-win-the-2025-us-open' }, // Real market: https://zephyr.digital/markets/view/428-will-jannik-sinner-win-the-2025-us-open/
        // polymarket: { marketId: '2025-us-open-winner-m', type: 'multi-outcome', playerName: 'Jannik Sinner' }, // TODO: Find correct event ID - current one returns validation error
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
        const kalshiConfig = mapping.platforms.kalshi;
        this.logger.log(`Fetching Kalshi market: ${kalshiConfig.marketId} (type: ${kalshiConfig.type || 'standard'})`);
        
        let kalshiMarket: PlatformMarket | null = null;
        
        if (kalshiConfig.type === 'series' && kalshiConfig.playerName) {
          // Handle series market - find specific player
          kalshiMarket = await this.kalshiService.findMarketByPlayer(kalshiConfig.marketId, kalshiConfig.playerName);
        } else if (kalshiConfig.priceThreshold) {
          // Handle price threshold markets
          kalshiMarket = await this.kalshiService.findMarketByPriceThreshold(kalshiConfig.marketId, kalshiConfig.priceThreshold);
        } else {
          // Handle standard direct market
          kalshiMarket = await this.kalshiService.fetchMarket(kalshiConfig.marketId);
        }
        
        if (kalshiMarket) {
          platforms.push(kalshiMarket);
          this.logger.log(`Kalshi market loaded: ${kalshiMarket.title} - Yes: ${kalshiMarket.yesPrice}¢, No: ${kalshiMarket.noPrice}¢`);
        }
      }

      if (mapping.platforms.polymarket) {
        const polymarketConfig = mapping.platforms.polymarket;
        this.logger.log(`Fetching Polymarket market: ${polymarketConfig.marketId} (type: ${polymarketConfig.type || 'standard'})`);
        
        let polymarketMarket: PlatformMarket | null = null;
        
        if (polymarketConfig.type === 'multi-outcome' && polymarketConfig.playerName) {
          // Handle multi-outcome market - find specific player
          polymarketMarket = await this.polymarketService.findPlayerInMultiOutcomeMarket(polymarketConfig.marketId, polymarketConfig.playerName);
        } else if (polymarketConfig.priceThreshold) {
          // Handle price threshold markets
          polymarketMarket = await this.polymarketService.findMarketByPriceThreshold(polymarketConfig.marketId, polymarketConfig.priceThreshold);
        } else {
          // Handle standard direct market
          polymarketMarket = await this.polymarketService.fetchMarket(polymarketConfig.marketId);
        }
        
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
