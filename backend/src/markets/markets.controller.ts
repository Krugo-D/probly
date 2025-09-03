import { Controller, Get, Logger, Param, Post } from '@nestjs/common';
import { PlatformOrchestratorService } from '../platform-services/platform-orchestrator.service';
// import { MarketSyncService } from './market-sync.service';

@Controller('markets')
export class MarketsController {
  private readonly logger = new Logger(MarketsController.name);

  constructor(
    private readonly platformOrchestrator: PlatformOrchestratorService,
    // private readonly marketSyncService: MarketSyncService, // Temporarily disabled
  ) {}

  // Universal market index endpoints
  @Get('universal/test')
  async testUniversalIndex() {
    this.logger.log('🧪 GET /markets/universal/test - Testing universal market index');
    
    try {
      this.logger.log('🔄 Testing basic endpoint functionality...');
      
      return {
        success: true,
        message: 'Universal market index test completed (simplified)',
        marketsCount: 0,
        platforms: {},
        sampleMarkets: [],
        note: 'External API calls temporarily disabled for debugging',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('❌ Universal index test failed:', error.message);
      return {
        success: false,
        message: 'Universal index test failed',
        error: error.message,
      };
    }
  }

  @Get('universal/search/:query')
  async searchUniversalMarkets(@Param('query') query: string) {
    this.logger.log(`🔍 GET /markets/universal/search/${query} - Searching universal markets`);
    
    try {
      this.logger.log(`🔍 Search query: "${query}" (simplified)`);
      
      return {
        success: true,
        query,
        resultsCount: 0,
        results: [],
        note: 'External API calls temporarily disabled for debugging',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`❌ Universal search failed for "${query}":`, error.message);
      return {
        success: false,
        query,
        error: error.message,
      };
    }
  }

            // @Post('universal/sync')
          // async syncUniversalMarkets() {
          //   this.logger.log('🔄 POST /markets/universal/sync - Manual universal market sync');

          //   try {
          //     const results = await this.marketSyncService.manualSyncMarkets();

          //     this.logger.log(`✅ Universal market sync completed: ${results.created} created, ${results.updated} updated, ${results.skipped} skipped`);

          //     return {
          //       success: true,
          //       message: 'Universal market sync completed',
          //       results,
          //     };
          //   } catch (error) {
          //     this.logger.error('❌ Universal market sync failed:', error.message);
          //     return {
          //       success: false,
          //       message: 'Universal market sync failed',
          //       error: error.message,
          //     };
          //   }
          // }

            // Database endpoints - Temporarily disabled
          // @Get('database/stats')
          // async getDatabaseStats() {
          //   this.logger.log('📊 GET /markets/database/stats - Getting database statistics');

          //   try {
          //     const stats = await this.marketSyncService.getMarketStatistics();

          //     return {
          //       success: true,
          //       message: 'Database statistics retrieved',
          //       stats,
          //     };
          //   } catch (error) {
          //     this.logger.error('❌ Failed to get database stats:', error.message);
          //     return {
          //       success: false,
          //       message: 'Failed to get database stats',
          //       error: error.message,
          //     };
          //   }
          // }

          // @Get('database/search/:query')
          // async searchDatabaseMarkets(@Param('query') query: string) {
          //   this.logger.log(`🔍 GET /markets/database/search/${query} - Searching database markets`);

          //   try {
          //     const markets = await this.marketSyncService.searchMarketsInDatabase(query, 20);

          //     this.logger.log(`✅ Database search completed: ${markets.length} results for "${query}"`);

          //     return {
          //       success: true,
          //       query,
          //       resultsCount: markets.length,
          //       results: markets.map(market => ({
          //         id: market.id,
          //         externalId: market.externalId,
          //         platform: market.platform,
          //         title: market.title,
          //         status: market.status,
          //         category: market.category,
          //         url: market.url,
          //         createdAt: market.createdAt,
          //       })),
          //     };
          //   } catch (error) {
          //     this.logger.error(`❌ Database search failed for "${query}":`, error.message);
          //     return {
          //       success: false,
          //       query,
          //       error: error.message,
          //     };
          //   }
          // }
}
