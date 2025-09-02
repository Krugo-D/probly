import { Injectable, Logger } from '@nestjs/common';
import { PolymarketCrawlerService } from './polymarket-crawler.service';
import { CrawlerMarketData } from './base-crawler.service';
import { Market } from '../database/entities/market.entity';
import { MarketPerformance } from '../database/entities/market-performance.entity';

@Injectable()
export class CrawlerOrchestratorService {
  private readonly logger = new Logger(CrawlerOrchestratorService.name);

  constructor(
    private readonly polymarketCrawler: PolymarketCrawlerService,
    // TODO: Add other crawlers as they're implemented
    // private readonly kalshiCrawler: KalshiCrawlerService,
    // private readonly manifoldCrawler: ManifoldCrawlerService,
    // private readonly zephyrCrawler: ZephyrCrawlerService,
  ) {}

  /**
   * Fetch all markets from all platforms
   */
  async fetchAllMarketsFromAllPlatforms(): Promise<CrawlerMarketData[]> {
    this.logger.log('🚀 Starting universal market fetch from all platforms');
    
    const startTime = Date.now();
    const allMarkets: CrawlerMarketData[] = [];
    const platformResults: Record<string, { success: boolean; count: number; error?: string }> = {};

    try {
      // Fetch from Polymarket
      try {
        this.logger.log('📊 Fetching markets from Polymarket...');
        const polymarketMarkets = await this.polymarketCrawler.fetchAllMarkets();
        allMarkets.push(...polymarketMarkets);
        platformResults.polymarket = { success: true, count: polymarketMarkets.length };
        this.logger.log(`✅ Polymarket: ${polymarketMarkets.length} markets fetched`);
      } catch (error) {
        this.logger.error('❌ Polymarket fetch failed:', error.message);
        platformResults.polymarket = { success: false, count: 0, error: error.message };
      }

      // TODO: Add other platforms as they're implemented
      // Kalshi
      // try {
      //   this.logger.log('📊 Fetching markets from Kalshi...');
      //   const kalshiMarkets = await this.kalshiCrawler.fetchAllMarkets();
      //   allMarkets.push(...kalshiMarkets);
      //   platformResults.kalshi = { success: true, count: kalshiMarkets.length };
      //   this.logger.log(`✅ Kalshi: ${kalshiMarkets.length} markets fetched`);
      // } catch (error) {
      //   this.logger.error('❌ Kalshi fetch failed:', error.message);
      //   platformResults.kalshi = { success: false, count: 0, error: error.message };
      // }

      // Manifold
      // try {
      //   this.logger.log('📊 Fetching markets from Manifold...');
      //   const manifoldMarkets = await this.manifoldCrawler.fetchAllMarkets();
      //   allMarkets.push(...manifoldMarkets);
      //   platformResults.manifold = { success: true, count: manifoldMarkets.length };
      //   this.logger.log(`✅ Manifold: ${manifoldMarkets.length} markets fetched`);
      // } catch (error) {
      //   this.logger.error('❌ Manifold fetch failed:', error.message);
      //   platformResults.manifold = { success: false, count: 0, error: error.message };
      // }

      // Zephyr
      // try {
      //   this.logger.log('📊 Fetching markets from Zephyr...');
      //   const zephyrMarkets = await this.zephyrCrawler.fetchAllMarkets();
      //   allMarkets.push(...zephyrMarkets);
      //   platformResults.zephyr = { success: true, count: zephyrMarkets.length };
      //   this.logger.log(`✅ Zephyr: ${zephyrMarkets.length} markets fetched`);
      // } catch (error) {
      //   this.logger.error('❌ Zephyr fetch failed:', error.message);
      //   platformResults.zephyr = { success: false, count: 0, error: error.message };
      // }

      const duration = Date.now() - startTime;
      
      // Log comprehensive summary
      this.logger.log('📈 Universal Market Fetch Summary:');
      this.logger.log(`⏱️  Total duration: ${duration}ms`);
      this.logger.log(`📊 Total markets fetched: ${allMarkets.length}`);
      
      for (const [platform, result] of Object.entries(platformResults)) {
        if (result.success) {
          this.logger.log(`✅ ${platform}: ${result.count} markets`);
        } else {
          this.logger.log(`❌ ${platform}: FAILED - ${result.error}`);
        }
      }

      // Log market statistics
      this.logMarketStatistics(allMarkets);
      
      return allMarkets;
    } catch (error) {
      this.logger.error('❌ Universal market fetch failed:', error.message);
      this.logger.error('Stack trace:', error.stack);
      throw error;
    }
  }

  /**
   * Fetch historical data for all markets
   */
  async fetchHistoricalDataForAllMarkets(markets: Market[], days: number = 30): Promise<MarketPerformance[]> {
    this.logger.log(`🔄 Starting historical data fetch for ${markets.length} markets (${days} days)`);
    
    const startTime = Date.now();
    const allPerformanceData: MarketPerformance[] = [];
    const platformResults: Record<string, { success: boolean; count: number; error?: string }> = {};

    try {
      // Group markets by platform
      const marketsByPlatform = this.groupMarketsByPlatform(markets);
      
      for (const [platform, platformMarkets] of Object.entries(marketsByPlatform)) {
        this.logger.log(`📊 Fetching historical data for ${platformMarkets.length} ${platform} markets...`);
        
        try {
          let platformPerformanceData: MarketPerformance[] = [];
          
          switch (platform) {
            case 'polymarket':
              // Polymarket doesn't provide historical data via API
              this.logger.warn(`⚠️ Historical data not available for ${platform} via API`);
              platformResults[platform] = { success: true, count: 0 };
              break;
              
            // TODO: Add other platforms as they're implemented
            // case 'kalshi':
            //   platformPerformanceData = await this.fetchKalshiHistoricalData(platformMarkets, days);
            //   break;
            // case 'manifold':
            //   platformPerformanceData = await this.fetchManifoldHistoricalData(platformMarkets, days);
            //   break;
            // case 'zephyr':
            //   platformPerformanceData = await this.fetchZephyrHistoricalData(platformMarkets, days);
            //   break;
              
            default:
              this.logger.warn(`⚠️ Historical data fetching not implemented for ${platform}`);
              platformResults[platform] = { success: true, count: 0 };
              break;
          }
          
          allPerformanceData.push(...platformPerformanceData);
          platformResults[platform] = { success: true, count: platformPerformanceData.length };
          
          this.logger.log(`✅ ${platform}: ${platformPerformanceData.length} historical data points fetched`);
        } catch (error) {
          this.logger.error(`❌ Historical data fetch failed for ${platform}:`, error.message);
          platformResults[platform] = { success: false, count: 0, error: error.message };
        }
      }

      const duration = Date.now() - startTime;
      
      // Log summary
      this.logger.log('📈 Historical Data Fetch Summary:');
      this.logger.log(`⏱️  Total duration: ${duration}ms`);
      this.logger.log(`📊 Total performance data points: ${allPerformanceData.length}`);
      
      for (const [platform, result] of Object.entries(platformResults)) {
        if (result.success) {
          this.logger.log(`✅ ${platform}: ${result.count} data points`);
        } else {
          this.logger.log(`❌ ${platform}: FAILED - ${result.error}`);
        }
      }
      
      return allPerformanceData;
    } catch (error) {
      this.logger.error('❌ Historical data fetch failed:', error.message);
      throw error;
    }
  }

  /**
   * Search markets across all platforms
   */
  async searchMarketsAcrossAllPlatforms(query: string, limit: number = 100): Promise<CrawlerMarketData[]> {
    this.logger.log(`🔍 Searching for "${query}" across all platforms`);
    
    const allResults: CrawlerMarketData[] = [];
    const platformResults: Record<string, { success: boolean; count: number; error?: string }> = {};

    try {
      // Search Polymarket
      try {
        const polymarketResults = await this.polymarketCrawler.searchMarkets(query, limit);
        allResults.push(...polymarketResults);
        platformResults.polymarket = { success: true, count: polymarketResults.length };
      } catch (error) {
        this.logger.error('❌ Polymarket search failed:', error.message);
        platformResults.polymarket = { success: false, count: 0, error: error.message };
      }

      // TODO: Add other platforms as they're implemented
      // Search Kalshi
      // try {
      //   const kalshiResults = await this.kalshiCrawler.searchMarkets(query, limit);
      //   allResults.push(...kalshiResults);
      //   platformResults.kalshi = { success: true, count: kalshiResults.length };
      // } catch (error) {
      //   this.logger.error('❌ Kalshi search failed:', error.message);
      //   platformResults.kalshi = { success: false, count: 0, error: error.message };
      // }

      // Sort by relevance (simple implementation - could be enhanced)
      allResults.sort((a, b) => {
        const aRelevance = this.calculateRelevance(a, query);
        const bRelevance = this.calculateRelevance(b, query);
        return bRelevance - aRelevance;
      });

      // Limit results
      const limitedResults = allResults.slice(0, limit);

      this.logger.log(`✅ Search completed: ${limitedResults.length} results for "${query}"`);
      
      for (const [platform, result] of Object.entries(platformResults)) {
        if (result.success) {
          this.logger.log(`✅ ${platform}: ${result.count} results`);
        } else {
          this.logger.log(`❌ ${platform}: FAILED - ${result.error}`);
        }
      }
      
      return limitedResults;
    } catch (error) {
      this.logger.error('❌ Cross-platform search failed:', error.message);
      throw error;
    }
  }

  /**
   * Group markets by platform
   */
  private groupMarketsByPlatform(markets: Market[]): Record<string, Market[]> {
    return markets.reduce((acc, market) => {
      if (!acc[market.platform]) {
        acc[market.platform] = [];
      }
      acc[market.platform].push(market);
      return acc;
    }, {} as Record<string, Market[]>);
  }

  /**
   * Calculate search relevance score
   */
  private calculateRelevance(market: CrawlerMarketData, query: string): number {
    const queryLower = query.toLowerCase();
    const titleLower = market.title.toLowerCase();
    const descriptionLower = market.description?.toLowerCase() || '';
    
    let score = 0;
    
    // Exact title match
    if (titleLower === queryLower) score += 100;
    
    // Title contains query
    if (titleLower.includes(queryLower)) score += 50;
    
    // Description contains query
    if (descriptionLower.includes(queryLower)) score += 25;
    
    // Active markets get bonus
    if (market.status === 'active') score += 10;
    
    return score;
  }

  /**
   * Log comprehensive market statistics
   */
  private logMarketStatistics(markets: CrawlerMarketData[]): void {
    const stats = {
      total: markets.length,
      byPlatform: markets.reduce((acc, market) => {
        acc[market.platform] = (acc[market.platform] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      byStatus: markets.reduce((acc, market) => {
        acc[market.status] = (acc[market.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      byCategory: markets.reduce((acc, market) => {
        acc[market.category || 'Unknown'] = (acc[market.category || 'Unknown'] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      byOutcomeType: markets.reduce((acc, market) => {
        acc[market.outcomeType] = (acc[market.outcomeType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };

    this.logger.log('📊 Universal Market Statistics:');
    this.logger.log(`📈 Total markets: ${stats.total}`);
    this.logger.log(`🏢 By platform:`, stats.byPlatform);
    this.logger.log(`📋 By status:`, stats.byStatus);
    this.logger.log(`🏷️  By category:`, stats.byCategory);
    this.logger.log(`🎯 By outcome type:`, stats.byOutcomeType);
  }
}
