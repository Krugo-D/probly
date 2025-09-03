import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { MarketPerformance } from '../database/entities/market-performance.entity';
import { MarketStatus, OutcomeType } from '../database/entities/market.entity';
import { BasePlatformService, PlatformConfig, PlatformMarketData } from './base-platform.service';

interface KalshiMarketResponse {
  market: {
    ticker: string;
    title: string;
    last_price: number;
    volume: number;
    status: string;
    close_time: string;
    description?: string;
  };
}

interface KalshiSeriesResponse {
  markets: Array<{
    ticker: string;
    title: string;
    subtitle: string;
    last_price: number;
    volume: number;
    status: string;
    floor_strike: number;
    close_time: string;
  }>;
}

interface KalshiMarketsListResponse {
  markets: Array<{
    ticker: string;
    title: string;
    last_price: number;
    volume: number;
    status: string;
    close_time: string;
    description?: string;
  }>;
}

@Injectable()
export class KalshiPlatformService extends BasePlatformService {
  constructor(httpService: HttpService) {
    const config: PlatformConfig = {
      platform: 'kalshi',
      baseUrl: 'https://api.elections.kalshi.com/trade-api/v2',
      rateLimitMs: 200, // 5 requests per second (more conservative)
      maxRetries: 3,
      timeoutMs: 10000,
    };
    super(httpService, config);
  }

  protected async fetchMarketsFromAPI(): Promise<PlatformMarketData[]> {
    this.logger.log('🔄 Fetching all markets from Kalshi API');
    
    try {
      // Fetch all markets from Kalshi
      const marketsResponse = await this.makeRequest<KalshiMarketsListResponse>(`${this.config.baseUrl}/markets`);
      this.logger.log(`📋 Found ${marketsResponse.markets.length} markets on Kalshi`);
      
      const allMarkets: PlatformMarketData[] = [];
      
      for (const market of marketsResponse.markets) {
        try {
          const platformData = this.convertKalshiMarket(market);
          if (platformData) {
            allMarkets.push(platformData);
          }
        } catch (error) {
          this.logger.warn(`⚠️ Failed to convert market ${market.ticker}:`, error.message);
        }
      }
      
      this.logger.log(`✅ Successfully processed ${allMarkets.length} markets from Kalshi API`);
      this.logPlatformStats(allMarkets);
      
      return allMarkets;
    } catch (error) {
      this.logger.error('❌ Failed to fetch markets from Kalshi API:', error.message);
      throw error;
    }
  }

  protected async fetchHistoricalDataFromAPI(externalId: string, days: number): Promise<MarketPerformance[]> {
    this.logger.log(`🔄 Fetching ${days} days of historical data for Kalshi:${externalId}`);
    
    try {
      // Kalshi doesn't provide historical data via API, so we'll return empty array
      this.logger.warn(`⚠️ Historical data fetching not implemented for Kalshi:${externalId}`);
      return [];
    } catch (error) {
      this.logger.error(`❌ Failed to fetch historical data for Kalshi:${externalId}:`, error.message);
      throw error;
    }
  }

  private convertKalshiMarket(market: KalshiMarketsListResponse['markets'][0]): PlatformMarketData | null {
    try {
      // Determine market status
      let status: MarketStatus;
      let resolvedAt: Date | undefined;
      
      switch (market.status.toLowerCase()) {
        case 'active':
          status = MarketStatus.ACTIVE;
          break;
        case 'closed':
          status = MarketStatus.CLOSED;
          break;
        case 'resolved':
          status = MarketStatus.RESOLVED;
          resolvedAt = new Date(); // We don't have exact resolution time
          break;
        default:
          status = MarketStatus.CANCELLED;
      }

      // Kalshi markets are typically binary
      const outcomeType = OutcomeType.BINARY;

      // Kalshi provides last_price, no_price is 100 - last_price
      const yesPrice = market.last_price;
      const noPrice = 100 - yesPrice;

      // Create outcomes array
      const marketOutcomes = [
        {
          name: 'Yes',
          order: 0,
          isWinning: status === MarketStatus.RESOLVED && yesPrice === 100,
        },
        {
          name: 'No',
          order: 1,
          isWinning: status === MarketStatus.RESOLVED && noPrice === 100,
        },
      ];

      // Categorize market
      const { category, subcategory } = this.categorizeMarket(market.title, market.description);

      // Parse close time
      let closeTime: Date | undefined;
      if (market.close_time) {
        closeTime = new Date(market.close_time);
      }

      const platformData: PlatformMarketData = {
        externalId: market.ticker,
        platform: this.config.platform,
        title: market.title,
        description: market.description,
        category,
        subcategory,
        status,
        outcomeType,
        outcomes: marketOutcomes,
        performance: {
          yesPrice,
          noPrice,
          volume24h: market.volume,
          volumeTotal: market.volume,
        },
        url: `https://kalshi.com/markets/${market.ticker}`,
        closeTime,
        resolvedAt,
      };

      this.logger.debug(`✅ Converted Kalshi market: ${market.ticker} - "${market.title}" (${status})`);
      
      return platformData;
    } catch (error) {
      this.logger.error(`❌ Failed to convert Kalshi market ${market.ticker}:`, error.message);
      return null;
    }
  }

  /**
   * Fetch a specific market by ID via API
   */
  async fetchMarketById(marketId: string): Promise<PlatformMarketData | null> {
    this.logger.log(`🔄 Fetching specific market from Kalshi API: ${marketId}`);
    
    try {
      const response = await this.makeRequest<KalshiMarketResponse>(`${this.config.baseUrl}/markets/${marketId}`);
      
      if (!response.market) {
        this.logger.warn(`⚠️ Market not found on Kalshi: ${marketId}`);
        return null;
      }

      const platformData = this.convertKalshiMarket(response.market);
      
      if (platformData) {
        this.logger.log(`✅ Successfully fetched Kalshi market: ${marketId}`);
      }
      
      return platformData;
    } catch (error) {
      this.logger.error(`❌ Failed to fetch Kalshi market ${marketId}:`, error.message);
      return null;
    }
  }

  /**
   * Search markets by query via API
   */
  async searchMarkets(query: string, limit: number = 100): Promise<PlatformMarketData[]> {
    this.logger.log(`🔍 Searching Kalshi markets for: "${query}"`);
    
    try {
      const allMarkets = await this.fetchMarketsFromAPI();
      const filteredMarkets = allMarkets
        .filter(market => 
          market.title.toLowerCase().includes(query.toLowerCase()) ||
          market.description?.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, limit);

      this.logger.log(`✅ Found ${filteredMarkets.length} Kalshi markets matching "${query}"`);
      return filteredMarkets;
    } catch (error) {
      this.logger.error(`❌ Failed to search Kalshi markets for "${query}":`, error.message);
      return [];
    }
  }

  /**
   * Find markets by player in series (for sports markets)
   */
  async findMarketByPlayer(seriesTicker: string, playerName: string): Promise<PlatformMarketData | null> {
    this.logger.log(`🔍 Searching for ${playerName} in Kalshi series ${seriesTicker}`);
    
    try {
      const response = await this.makeRequest<KalshiSeriesResponse>(`${this.config.baseUrl}/series/${seriesTicker}/markets`);
      
      const targetMarket = response.markets.find(market => 
        market.title.toLowerCase().includes(playerName.toLowerCase()) ||
        market.subtitle.toLowerCase().includes(playerName.toLowerCase())
      );

      if (!targetMarket) {
        this.logger.warn(`⚠️ No market found for ${playerName} in series ${seriesTicker}`);
        return null;
      }

      const platformData = this.convertKalshiMarket({
        ticker: targetMarket.ticker,
        title: targetMarket.title,
        last_price: targetMarket.last_price,
        volume: targetMarket.volume,
        status: targetMarket.status,
        close_time: targetMarket.close_time,
      });

      if (platformData) {
        this.logger.log(`✅ Found ${playerName} market: ${targetMarket.title} (${targetMarket.ticker})`);
      }

      return platformData;
    } catch (error) {
      this.logger.error(`❌ Failed to find market for ${playerName} in series ${seriesTicker}:`, error.message);
      return null;
    }
  }
}
