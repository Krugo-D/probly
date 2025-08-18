import { Injectable, Logger } from '@nestjs/common';
import { KalshiService, PlatformMarket } from '../platforms/kalshi.service';
import { ManifoldService } from '../platforms/manifold.service';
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
    manifold?: { marketId: string; targetPrice?: number };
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
  ) {}

  // Manual market mappings - this is where you'll add new markets
  private readonly marketMappings: ManualMarketMapping[] = [
    {
      id: 'bitcoin-100k-2025',
      title: 'Bitcoin >$100k in 2025',
      description: 'Will Bitcoin reach above $100,000 in 2025?',
      platforms: {
        kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 100000 },
        polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 100000 },
      },
    },
    {
      id: 'bitcoin-125k-2025',
      title: 'Bitcoin >$125k in 2025',
      description: 'Will Bitcoin reach above $125,000 in 2025?',
      platforms: {
        kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 125000 },
        polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 125000 },
      },
    },
    {
      id: 'bitcoin-150k-2025',
      title: 'Bitcoin >$150k in 2025',
      description: 'Will Bitcoin reach above $150,000 in 2025?',
      platforms: {
        kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 150000 },
        polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 150000 },
      },
    },
    {
      id: 'bitcoin-175k-2025',
      title: 'Bitcoin >$175k in 2025',
      description: 'Will Bitcoin reach above $175,000 in 2025?',
      platforms: {
        kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 175000 },
        polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 175000 },
      },
    },
    {
      id: 'bitcoin-200k-2025',
      title: 'Bitcoin >$200k in 2025',
      description: 'Will Bitcoin reach above $200,000 in 2025?',
      platforms: {
        kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 200000 },
        polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 200000 },
      },
    },

    {
      id: 'bitcoin-130k-2025',
      title: 'Bitcoin >$130k in 2025',
      description: 'Will Bitcoin reach $130,000 in 2025?',
      platforms: {
        kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 130000 },
        polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 130000 },
        manifold: { marketId: 'ONAgpzSqqz', targetPrice: 130000 },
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

      // Try to find additional Manifold markets that could match existing ones
      await this.findAndAddManifoldMarkets(markets);

      this.cachedMarkets = markets;
      this.lastUpdate = new Date();

      this.logger.log(`Market update completed. ${markets.length} markets available.`);
    } catch (error) {
      this.logger.error('Failed to update markets:', error.message);
      throw error;
    }
  }

  private async findAndAddManifoldMarkets(existingMarkets: Market[]): Promise<void> {
    try {
      this.logger.log('Searching for suitable Manifold markets to match with existing ones...');
      
      // Find Bitcoin-related markets on Manifold
      const bitcoinMarkets = await this.manifoldService.findBitcoinMarkets();
      this.logger.log(`Found ${bitcoinMarkets.length} Bitcoin-related markets on Manifold`);
      
      if (bitcoinMarkets.length > 0) {
        this.logger.log('Sample Bitcoin markets found:');
        bitcoinMarkets.slice(0, 3).forEach(m => {
          this.logger.log(`- ${m.question} (ID: ${m.id}, Probability: ${m.probability}, Volume: ${m.volume24Hours})`);
        });
      }

      // Helper matchers for cutoff and price
      const isYearEnd2025 = (text: string): boolean => {
        const q = text.toLowerCase();
        return (
          /dec\.?\s*31\s*,?\s*2025/.test(q) ||
          /december\s*31\s*,?\s*2025/.test(q) ||
          /by\s+the\s+end\s+of\s+2025/.test(q) ||
          /by\s+eoy\s*2025/.test(q) ||
          /end\s+of\s+2025/.test(q)
        );
      };
      
      const matchesTargetPrice = (text: string, priceUsd: number): boolean => {
        const q = text.replace(/[,\s]/g, '').toLowerCase();
        const kStr = `${Math.round(priceUsd / 1000)}k`;
        const numericStr = `${priceUsd}`;
        return (
          q.includes(`$${kStr}`) ||
          q.includes(`${kStr}`) ||
          q.includes(`$${numericStr}`) ||
          q.includes(`${numericStr}`) ||
          q.includes(`$${Math.round(priceUsd / 1000)}000`)
        );
      };

      // First, add specific Manifold markets configured in marketMappings
      for (const mapping of this.marketMappings) {
        if (!mapping.platforms.manifold) continue;
        
        const existingMarket = existingMarkets.find(m => m.id === mapping.id);
        if (!existingMarket) continue;
        
        this.logger.log(`Processing specific Manifold market for ${mapping.title}: ${mapping.platforms.manifold.marketId}`);
        
        // Check if this Manifold market is already added
        const alreadyExists = existingMarket.platforms.some(p => p.id === mapping.platforms.manifold.marketId && p.platform === 'Manifold');
        if (!alreadyExists) {
          const manifoldMarket = await this.manifoldService.fetchMarket(mapping.platforms.manifold.marketId);
          if (manifoldMarket) {
            existingMarket.platforms.push(manifoldMarket);
            existingMarket.totalVolume += manifoldMarket.volume;
            
            // Recalculate best odds
            existingMarket.bestYesOdds = existingMarket.platforms.reduce((best, current) =>
              current.yesPrice > best.yesPrice ? current : best
            );
            existingMarket.bestNoOdds = existingMarket.platforms.reduce((best, current) =>
              current.noPrice > best.noPrice ? current : best
            );
            
            this.logger.log(`Added specific Manifold market to ${mapping.title}: ${manifoldMarket.title} (${manifoldMarket.yesPrice}¢)`);
          } else {
            this.logger.warn(`Failed to fetch specific Manifold market ${mapping.platforms.manifold.marketId} for ${mapping.title}`);
          }
        } else {
          this.logger.log(`Specific Manifold market already exists for ${mapping.title}`);
        }
      }
      
      // Then, try dynamic matching for any remaining Bitcoin markets without Manifold data
      const bitcoinCutoffs = [
        { id: 'bitcoin-100k-2025', targetPrice: 100000 },
        { id: 'bitcoin-125k-2025', targetPrice: 125000 },
        { id: 'bitcoin-150k-2025', targetPrice: 150000 },
        { id: 'bitcoin-175k-2025', targetPrice: 175000 },
        { id: 'bitcoin-200k-2025', targetPrice: 200000 },
      ];

      for (const cutoff of bitcoinCutoffs) {
        const bitcoinMarket = existingMarkets.find(m => m.id === cutoff.id);
        if (!bitcoinMarket) continue;
        
        // Skip if already has Manifold market
        if (bitcoinMarket.platforms.some(p => p.platform === 'Manifold')) continue;
        
        this.logger.log(`Processing Bitcoin market for dynamic matching: ${bitcoinMarket.title} (target: $${cutoff.targetPrice.toLocaleString()})`);
        
        // Look for a Manifold market that could be about Bitcoin reaching this cutoff
        const suitableManifoldMarket = bitcoinMarkets.find(m => {
          const q = m.question;
          return isYearEnd2025(q) && (
            matchesTargetPrice(q, cutoff.targetPrice) || 
            /above|over|higher/.test(q.toLowerCase())
          );
        });

        if (suitableManifoldMarket) {
          this.logger.log(`Found suitable Manifold market: ${suitableManifoldMarket.question}`);
          
          const manifoldPlatform = await this.manifoldService.fetchMarket(suitableManifoldMarket.id);
          if (manifoldPlatform) {
            this.logger.log(`Successfully fetched Manifold market: ${manifoldPlatform.title}`);
            bitcoinMarket.platforms.push(manifoldPlatform);
            
            // Recalculate best odds and total volume
            bitcoinMarket.bestYesOdds = bitcoinMarket.platforms.reduce((best, current) =>
              current.yesPrice > best.yesPrice ? current : best
            );
            bitcoinMarket.bestNoOdds = bitcoinMarket.platforms.reduce((best, current) =>
              current.noPrice > best.noPrice ? current : best
            );
            bitcoinMarket.totalVolume = bitcoinMarket.platforms.reduce((sum, platform) => sum + platform.volume, 0);
            
            this.logger.log(`Added Manifold market to Bitcoin comparison: ${manifoldPlatform.id}`);
          } else {
            this.logger.warn(`Failed to fetch Manifold market: ${suitableManifoldMarket.id}`);
          }
        } else {
          this.logger.log(`No suitable Manifold market found for ${cutoff.id} ($${cutoff.targetPrice.toLocaleString()})`);
        }
      }
    } catch (error) {
      this.logger.error('Failed to find and add Manifold markets:', error.message);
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
