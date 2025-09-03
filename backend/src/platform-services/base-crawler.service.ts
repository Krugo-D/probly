import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Market, MarketStatus, OutcomeType } from '../database/entities/market.entity';
import { MarketOutcome } from '../database/entities/market-outcome.entity';
import { MarketPerformance } from '../database/entities/market-performance.entity';

export interface CrawlerMarketData {
  externalId: string;
  platform: string; // Add platform property
  title: string;
  description?: string;
  category?: string;
  subcategory?: string;
  status: MarketStatus;
  outcomeType: OutcomeType;
  outcomes: {
    name: string;
    order: number;
    isWinning?: boolean;
  }[];
  performance: {
    yesPrice?: number;
    noPrice?: number;
    volume24h?: number;
    volumeTotal?: number;
    liquidity?: number;
  };
  url?: string;
  closeTime?: Date;
  resolvedAt?: Date;
}

export interface CrawlerConfig {
  platform: string;
  baseUrl: string;
  rateLimitMs: number;
  maxRetries: number;
  timeoutMs: number;
}

@Injectable()
export abstract class BaseCrawlerService {
  protected readonly logger = new Logger(this.constructor.name);
  protected lastRequestTime = 0;

  constructor(
    protected readonly httpService: HttpService,
    protected readonly config: CrawlerConfig,
  ) {}

  /**
   * Fetch all markets from the platform
   */
  async fetchAllMarkets(): Promise<CrawlerMarketData[]> {
    this.logger.log(`🔄 Starting to fetch all markets from ${this.config.platform}`);
    
    try {
      const startTime = Date.now();
      const markets = await this.fetchMarketsFromPlatform();
      const duration = Date.now() - startTime;
      
      this.logger.log(`✅ Successfully fetched ${markets.length} markets from ${this.config.platform} in ${duration}ms`);
      
      // Log summary of market statuses
      const statusCounts = markets.reduce((acc, market) => {
        acc[market.status] = (acc[market.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      this.logger.log(`📊 Market status summary for ${this.config.platform}:`, statusCounts);
      
      return markets;
    } catch (error) {
      this.logger.error(`❌ Failed to fetch all markets from ${this.config.platform}:`, error.message);
      this.logger.error(`Stack trace:`, error.stack);
      throw error;
    }
  }

  /**
   * Fetch historical data for a specific market
   */
  async fetchHistoricalData(externalId: string, days: number = 30): Promise<MarketPerformance[]> {
    this.logger.log(`🔄 Fetching ${days} days of historical data for ${this.config.platform}:${externalId}`);
    
    try {
      const performanceData = await this.fetchHistoricalDataFromPlatform(externalId, days);
      this.logger.log(`✅ Successfully fetched ${performanceData.length} historical data points for ${this.config.platform}:${externalId}`);
      return performanceData;
    } catch (error) {
      this.logger.error(`❌ Failed to fetch historical data for ${this.config.platform}:${externalId}:`, error.message);
      throw error;
    }
  }

  /**
   * Convert platform-specific data to standardized format
   */
  protected abstract fetchMarketsFromPlatform(): Promise<CrawlerMarketData[]>;

  /**
   * Fetch historical data from platform (to be implemented by subclasses)
   */
  protected abstract fetchHistoricalDataFromPlatform(externalId: string, days: number): Promise<MarketPerformance[]>;

  /**
   * Rate limiting to respect platform limits
   */
  protected async rateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.config.rateLimitMs) {
      const waitTime = this.config.rateLimitMs - timeSinceLastRequest;
      this.logger.debug(`⏳ Rate limiting: waiting ${waitTime}ms before next request`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
  }

  /**
   * Make HTTP request with retry logic and logging
   */
  protected async makeRequest<T>(url: string, options: any = {}): Promise<T> {
    const maxRetries = this.config.maxRetries;
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.rateLimit();
        
        this.logger.debug(`🌐 Making request to ${url} (attempt ${attempt}/${maxRetries})`);
        
        const response = await firstValueFrom(
          this.httpService.get<T>(url, {
            timeout: this.config.timeoutMs,
            ...options,
          })
        );

        this.logger.debug(`✅ Request successful: ${url} (${response.status})`);
        return response.data;
      } catch (error) {
        lastError = error;
        this.logger.warn(`⚠️ Request failed (attempt ${attempt}/${maxRetries}): ${url} - ${error.message}`);
        
        if (attempt < maxRetries) {
          const backoffDelay = Math.pow(2, attempt) * 1000; // Exponential backoff
          this.logger.debug(`⏳ Retrying in ${backoffDelay}ms...`);
          await new Promise(resolve => setTimeout(resolve, backoffDelay));
        }
      }
    }

    this.logger.error(`❌ All ${maxRetries} attempts failed for ${url}:`, lastError.message);
    throw lastError;
  }

  /**
   * Convert to Market entity
   */
  protected convertToMarket(crawlerData: CrawlerMarketData): Market {
    const market = new Market();
    market.externalId = crawlerData.externalId;
    market.platform = this.config.platform;
    market.title = crawlerData.title;
    market.description = crawlerData.description;
    market.category = crawlerData.category;
    market.subcategory = crawlerData.subcategory;
    market.status = crawlerData.status;
    market.outcomeType = crawlerData.outcomeType;
    market.url = crawlerData.url;
    market.closeTime = crawlerData.closeTime;
    market.resolvedAt = crawlerData.resolvedAt;

    // Create outcomes
    market.outcomes = crawlerData.outcomes.map(outcomeData => {
      const outcome = new MarketOutcome();
      outcome.outcomeName = outcomeData.name;
      outcome.outcomeOrder = outcomeData.order;
      outcome.isWinningOutcome = outcomeData.isWinning || false;
      return outcome;
    });

    return market;
  }

  /**
   * Convert to MarketPerformance entity
   */
  protected convertToMarketPerformance(
    marketId: string,
    timestamp: Date,
    performance: CrawlerMarketData['performance']
  ): MarketPerformance {
    const marketPerformance = new MarketPerformance();
    marketPerformance.marketId = marketId;
    marketPerformance.timestamp = timestamp;
    marketPerformance.yesPrice = performance.yesPrice;
    marketPerformance.noPrice = performance.noPrice;
    marketPerformance.volume24h = performance.volume24h;
    marketPerformance.volumeTotal = performance.volumeTotal;
    marketPerformance.liquidity = performance.liquidity;
    return marketPerformance;
  }

  /**
   * Categorize market based on title and description
   */
  protected categorizeMarket(title: string, description?: string): { category: string; subcategory: string } {
    const text = `${title} ${description || ''}`.toLowerCase();
    
    // Politics
    if (text.includes('president') || text.includes('election') || text.includes('trump') || text.includes('biden')) {
      return { category: 'Politics', subcategory: 'Presidential Elections' };
    }
    
    // Sports
    if (text.includes('tennis') || text.includes('us open') || text.includes('wimbledon')) {
      return { category: 'Sports', subcategory: 'Tennis' };
    }
    if (text.includes('nba') || text.includes('basketball') || text.includes('lakers')) {
      return { category: 'Sports', subcategory: 'Basketball' };
    }
    
    // Cryptocurrency
    if (text.includes('bitcoin') || text.includes('btc')) {
      return { category: 'Cryptocurrency', subcategory: 'Bitcoin' };
    }
    if (text.includes('ethereum') || text.includes('eth')) {
      return { category: 'Cryptocurrency', subcategory: 'Ethereum' };
    }
    
    // World Events
    if (text.includes('ukraine') || text.includes('russia') || text.includes('ceasefire')) {
      return { category: 'World Events', subcategory: 'Conflicts' };
    }
    
    // Default
    return { category: 'Other', subcategory: 'General' };
  }

  /**
   * Log platform statistics
   */
  protected logPlatformStats(markets: CrawlerMarketData[]): void {
    const stats = {
      total: markets.length,
      active: markets.filter(m => m.status === MarketStatus.ACTIVE).length,
      resolved: markets.filter(m => m.status === MarketStatus.RESOLVED).length,
      closed: markets.filter(m => m.status === MarketStatus.CLOSED).length,
      binary: markets.filter(m => m.outcomeType === OutcomeType.BINARY).length,
      multi: markets.filter(m => m.outcomeType === OutcomeType.MULTI).length,
      series: markets.filter(m => m.outcomeType === OutcomeType.SERIES).length,
    };

    this.logger.log(`📈 ${this.config.platform} Platform Statistics:`, stats);
  }
}
