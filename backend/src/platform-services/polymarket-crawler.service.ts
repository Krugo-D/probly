import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { BaseCrawlerService, CrawlerMarketData, CrawlerConfig } from './base-crawler.service';
import { MarketPerformance } from '../database/entities/market-performance.entity';
import { MarketStatus, OutcomeType } from '../database/entities/market.entity';

interface PolymarketEventResponse {
  id: string;
  slug: string;
  title: string;
  markets: PolymarketMarketResponse[];
}

interface PolymarketMarketResponse {
  id: string;
  slug: string;
  question: string;
  outcomes: string; // JSON string: ["Yes","No"] or ["Player1","Player2","Player3",...]
  outcomePrices: string; // JSON string: ["0.44","0.56"] or multi-outcome prices
  volume: string; // numeric string
  active: boolean;
  closed: boolean;
  groupItemTitle?: string; // For markets within a group
  closeTime?: string;
  resolution?: string;
}

@Injectable()
export class PolymarketCrawlerService extends BaseCrawlerService {
  constructor(httpService: HttpService) {
    const config: CrawlerConfig = {
      platform: 'polymarket',
      baseUrl: 'https://gamma-api.polymarket.com',
      rateLimitMs: 100, // 10 requests per second
      maxRetries: 3,
      timeoutMs: 10000,
    };
    super(httpService, config);
  }

  protected async fetchMarketsFromPlatform(): Promise<CrawlerMarketData[]> {
    this.logger.log('🔄 Fetching all markets from Polymarket API');
    
    try {
      // Fetch all events first
      const eventsResponse = await this.makeRequest<PolymarketEventResponse[]>(`${this.config.baseUrl}/events`);
      this.logger.log(`📋 Found ${eventsResponse.length} events on Polymarket`);
      
      const allMarkets: CrawlerMarketData[] = [];
      
      for (const event of eventsResponse) {
        this.logger.debug(`📊 Processing event: ${event.title} (${event.markets.length} markets)`);
        
        for (const market of event.markets) {
          try {
            const crawlerData = this.convertPolymarketMarket(market, event);
            if (crawlerData) {
              allMarkets.push(crawlerData);
            }
          } catch (error) {
            this.logger.warn(`⚠️ Failed to convert market ${market.slug}:`, error.message);
          }
        }
      }
      
      this.logger.log(`✅ Successfully processed ${allMarkets.length} markets from Polymarket`);
      this.logPlatformStats(allMarkets);
      
      return allMarkets;
    } catch (error) {
      this.logger.error('❌ Failed to fetch markets from Polymarket:', error.message);
      throw error;
    }
  }

  protected async fetchHistoricalDataFromPlatform(externalId: string, days: number): Promise<MarketPerformance[]> {
    this.logger.log(`🔄 Fetching ${days} days of historical data for Polymarket:${externalId}`);
    
    try {
      // Polymarket doesn't provide historical data via API, so we'll return empty array
      // In a real implementation, we might need to scrape this data or use a different approach
      this.logger.warn(`⚠️ Historical data fetching not implemented for Polymarket:${externalId}`);
      return [];
    } catch (error) {
      this.logger.error(`❌ Failed to fetch historical data for Polymarket:${externalId}:`, error.message);
      throw error;
    }
  }

  private convertPolymarketMarket(market: PolymarketMarketResponse, event: PolymarketEventResponse): CrawlerMarketData | null {
    try {
      // Parse outcomes and prices
      let outcomes: string[];
      let prices: string[];
      
      try {
        outcomes = JSON.parse(market.outcomes);
        prices = JSON.parse(market.outcomePrices);
      } catch (parseError) {
        this.logger.warn(`⚠️ Failed to parse outcomes/prices for ${market.slug}:`, parseError.message);
        return null;
      }

      // Determine market status
      let status: MarketStatus;
      let resolvedAt: Date | undefined;
      
      if (market.closed) {
        status = MarketStatus.CLOSED;
        if (market.resolution) {
          status = MarketStatus.RESOLVED;
          resolvedAt = new Date(); // We don't have exact resolution time
        }
      } else if (!market.active) {
        status = MarketStatus.CANCELLED;
      } else {
        status = MarketStatus.ACTIVE;
      }

      // Determine outcome type
      const outcomeType = outcomes.length === 2 ? OutcomeType.BINARY : OutcomeType.MULTI;

      // Create outcomes array
      const marketOutcomes = outcomes.map((outcome, index) => ({
        name: outcome,
        order: index,
        isWinning: status === MarketStatus.RESOLVED && market.resolution === outcome,
      }));

      // Calculate binary market prices
      let yesPrice: number | undefined;
      let noPrice: number | undefined;
      
      if (outcomeType === OutcomeType.BINARY && prices.length >= 2) {
        yesPrice = Math.round(parseFloat(prices[0]) * 100);
        noPrice = Math.round(parseFloat(prices[1]) * 100);
      }

      // Categorize market
      const { category, subcategory } = this.categorizeMarket(market.question);

      // Parse volume
      const volume = Number(market.volume || 0);

      // Parse close time
      let closeTime: Date | undefined;
      if (market.closeTime) {
        closeTime = new Date(market.closeTime);
      }

      const crawlerData: CrawlerMarketData = {
        externalId: market.slug,
        platform: this.config.platform,
        title: market.question,
        description: event.title,
        category,
        subcategory,
        status,
        outcomeType,
        outcomes: marketOutcomes,
        performance: {
          yesPrice,
          noPrice,
          volume24h: volume,
          volumeTotal: volume,
        },
        url: `https://polymarket.com/event/${market.slug}`,
        closeTime,
        resolvedAt,
      };

      this.logger.debug(`✅ Converted Polymarket market: ${market.slug} - "${market.question}" (${status})`);
      
      return crawlerData;
    } catch (error) {
      this.logger.error(`❌ Failed to convert Polymarket market ${market.slug}:`, error.message);
      return null;
    }
  }

  /**
   * Fetch a specific market by ID
   */
  async fetchMarketById(marketId: string): Promise<CrawlerMarketData | null> {
    this.logger.log(`🔄 Fetching specific market from Polymarket: ${marketId}`);
    
    try {
      const response = await this.makeRequest<PolymarketMarketResponse[]>(`${this.config.baseUrl}/markets?slug=${marketId}`);
      
      if (response.length === 0) {
        this.logger.warn(`⚠️ Market not found on Polymarket: ${marketId}`);
        return null;
      }

      const market = response[0];
      const crawlerData = this.convertPolymarketMarket(market, { id: '', slug: '', title: '', markets: [market] });
      
      if (crawlerData) {
        this.logger.log(`✅ Successfully fetched Polymarket market: ${marketId}`);
      }
      
      return crawlerData;
    } catch (error) {
      this.logger.error(`❌ Failed to fetch Polymarket market ${marketId}:`, error.message);
      return null;
    }
  }

  /**
   * Search markets by query
   */
  async searchMarkets(query: string, limit: number = 100): Promise<CrawlerMarketData[]> {
    this.logger.log(`🔍 Searching Polymarket markets for: "${query}"`);
    
    try {
      const allMarkets = await this.fetchMarketsFromPlatform();
      const filteredMarkets = allMarkets
        .filter(market => 
          market.title.toLowerCase().includes(query.toLowerCase()) ||
          market.description?.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, limit);

      this.logger.log(`✅ Found ${filteredMarkets.length} Polymarket markets matching "${query}"`);
      return filteredMarkets;
    } catch (error) {
      this.logger.error(`❌ Failed to search Polymarket markets for "${query}":`, error.message);
      return [];
    }
  }
}
