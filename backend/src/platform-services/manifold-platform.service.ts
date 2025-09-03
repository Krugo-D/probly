import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { MarketPerformance } from '../database/entities/market-performance.entity';
import { MarketStatus, OutcomeType } from '../database/entities/market.entity';
import { BasePlatformService, PlatformConfig, PlatformMarketData } from './base-platform.service';

interface ManifoldMarketResponse {
  id: string;
  question: string;
  outcomeType: string;
  probability: number;
  volume24Hours?: number;
  volume?: number;
  closeTime: number;
  isResolved: boolean;
  url?: string;
  slug?: string;
  pool?: {
    YES: number;
    NO: number;
  };
  description?: string;
  creatorId?: string;
  createdTime?: number;
  lastUpdatedTime?: number;
  outcome?: string;
}

interface ManifoldMarketsListResponse {
  markets: ManifoldMarketResponse[];
}

@Injectable()
export class ManifoldPlatformService extends BasePlatformService {
  constructor(httpService: HttpService) {
    const config: PlatformConfig = {
      platform: 'manifold',
      baseUrl: 'https://manifold.markets/api/v0',
      rateLimitMs: 100, // 10 requests per second
      maxRetries: 3,
      timeoutMs: 10000,
    };
    super(httpService, config);
  }

  protected async fetchMarketsFromAPI(): Promise<PlatformMarketData[]> {
    this.logger.log('🔄 Fetching all markets from Manifold API');
    
    try {
      // Fetch all markets from Manifold (limit to 1000 to avoid overwhelming)
      const marketsResponse = await this.makeRequest<ManifoldMarketsListResponse>(`${this.config.baseUrl}/markets?limit=1000`);
      this.logger.log(`📋 Found ${marketsResponse.markets.length} markets on Manifold`);
      
      const allMarkets: PlatformMarketData[] = [];
      
      for (const market of marketsResponse.markets) {
        try {
          const platformData = this.convertManifoldMarket(market);
          if (platformData) {
            allMarkets.push(platformData);
          }
        } catch (error) {
          this.logger.warn(`⚠️ Failed to convert market ${market.id}:`, error.message);
        }
      }
      
      this.logger.log(`✅ Successfully processed ${allMarkets.length} markets from Manifold API`);
      this.logPlatformStats(allMarkets);
      
      return allMarkets;
    } catch (error) {
      this.logger.error('❌ Failed to fetch markets from Manifold API:', error.message);
      throw error;
    }
  }

  protected async fetchHistoricalDataFromAPI(externalId: string, days: number): Promise<MarketPerformance[]> {
    this.logger.log(`🔄 Fetching ${days} days of historical data for Manifold:${externalId}`);
    
    try {
      // Manifold doesn't provide historical data via API, so we'll return empty array
      this.logger.warn(`⚠️ Historical data fetching not implemented for Manifold:${externalId}`);
      return [];
    } catch (error) {
      this.logger.error(`❌ Failed to fetch historical data for Manifold:${externalId}:`, error.message);
      throw error;
    }
  }

  private convertManifoldMarket(market: ManifoldMarketResponse): PlatformMarketData | null {
    try {
      // Skip non-binary markets for now
      if (market.outcomeType !== 'BINARY') {
        this.logger.debug(`⚠️ Skipping non-binary market ${market.id}: ${market.outcomeType}`);
        return null;
      }

      // Skip resolved markets for now (we can add them later)
      if (market.isResolved) {
        this.logger.debug(`⚠️ Skipping resolved market ${market.id}`);
        return null;
      }

      // Determine market status
      let status: MarketStatus;
      let resolvedAt: Date | undefined;
      
      if (market.isResolved) {
        status = MarketStatus.RESOLVED;
        resolvedAt = new Date(market.lastUpdatedTime || Date.now());
      } else if (market.closeTime && market.closeTime < Date.now()) {
        status = MarketStatus.CLOSED;
      } else {
        status = MarketStatus.ACTIVE;
      }

      // Manifold markets are binary
      const outcomeType = OutcomeType.BINARY;

      // Manifold provides probability as percentage
      const yesPrice = Math.round(market.probability * 100);
      const noPrice = 100 - yesPrice;

      // Create outcomes array
      const marketOutcomes = [
        {
          name: 'Yes',
          order: 0,
          isWinning: status === MarketStatus.RESOLVED && market.outcome === 'YES',
        },
        {
          name: 'No',
          order: 1,
          isWinning: status === MarketStatus.RESOLVED && market.outcome === 'NO',
        },
      ];

      // Categorize market
      const { category, subcategory } = this.categorizeMarket(market.question, market.description);

      // Parse close time
      let closeTime: Date | undefined;
      if (market.closeTime) {
        closeTime = new Date(market.closeTime);
      }

      // Calculate volume
      const volume = market.volume || market.volume24Hours || 0;

      const platformData: PlatformMarketData = {
        externalId: market.id,
        platform: this.config.platform,
        title: market.question,
        description: market.description,
        category,
        subcategory,
        status,
        outcomeType,
        outcomes: marketOutcomes,
        performance: {
          yesPrice,
          noPrice,
          volume24h: market.volume24Hours,
          volumeTotal: volume,
        },
        url: market.url || `https://manifold.markets/market/${market.slug || market.id}`,
        closeTime,
        resolvedAt,
      };

      this.logger.debug(`✅ Converted Manifold market: ${market.id} - "${market.question}" (${status})`);
      
      return platformData;
    } catch (error) {
      this.logger.error(`❌ Failed to convert Manifold market ${market.id}:`, error.message);
      return null;
    }
  }

  /**
   * Fetch a specific market by ID via API
   */
  async fetchMarketById(marketId: string): Promise<PlatformMarketData | null> {
    this.logger.log(`🔄 Fetching specific market from Manifold API: ${marketId}`);
    
    try {
      const response = await this.makeRequest<ManifoldMarketResponse>(`${this.config.baseUrl}/market/${marketId}`);
      
      if (!response.id) {
        this.logger.warn(`⚠️ Market not found on Manifold: ${marketId}`);
        return null;
      }

      const platformData = this.convertManifoldMarket(response);
      
      if (platformData) {
        this.logger.log(`✅ Successfully fetched Manifold market: ${marketId}`);
      }
      
      return platformData;
    } catch (error) {
      this.logger.error(`❌ Failed to fetch Manifold market ${marketId}:`, error.message);
      return null;
    }
  }

  /**
   * Search markets by query via API
   */
  async searchMarkets(query: string, limit: number = 100): Promise<PlatformMarketData[]> {
    this.logger.log(`🔍 Searching Manifold markets for: "${query}"`);
    
    try {
      const allMarkets = await this.fetchMarketsFromAPI();
      const filteredMarkets = allMarkets
        .filter(market => 
          market.title.toLowerCase().includes(query.toLowerCase()) ||
          market.description?.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, limit);

      this.logger.log(`✅ Found ${filteredMarkets.length} Manifold markets matching "${query}"`);
      return filteredMarkets;
    } catch (error) {
      this.logger.error(`❌ Failed to search Manifold markets for "${query}":`, error.message);
      return [];
    }
  }

  /**
   * Find Bitcoin markets specifically
   */
  async findBitcoinMarkets(): Promise<PlatformMarketData[]> {
    this.logger.log('🔍 Searching for Bitcoin markets on Manifold');
    
    try {
      const allMarkets = await this.fetchMarketsFromAPI();
      const bitcoinMarkets = allMarkets.filter(market =>
        market.title.toLowerCase().includes('bitcoin') &&
        (market.title.toLowerCase().includes('price') ||
         market.title.toLowerCase().includes('$') ||
         market.title.toLowerCase().includes('above') ||
         market.title.toLowerCase().includes('below') ||
         market.title.toLowerCase().includes('dip') ||
         market.title.toLowerCase().includes('reach'))
      );

      this.logger.log(`✅ Found ${bitcoinMarkets.length} Bitcoin markets on Manifold`);
      return bitcoinMarkets;
    } catch (error) {
      this.logger.error('❌ Failed to find Bitcoin markets on Manifold:', error.message);
      return [];
    }
  }
}
