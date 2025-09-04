import { Controller, Get, Logger, Param } from '@nestjs/common';
import { PlatformOrchestratorService } from '../platform-services/platform-orchestrator.service';

@Controller()
export class MarketsController {
  private readonly logger = new Logger(MarketsController.name);

  constructor(
    private readonly platformOrchestrator: PlatformOrchestratorService,
  ) {}

  @Get()
  async rootEndpoint() {
    this.logger.log('🏠 GET / - Root endpoint');
    
    return {
      success: true,
      message: 'Probly Backend API is running',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('test')
  async testEndpoint() {
    this.logger.log('🧪 GET /test - Basic test endpoint');
    
    return {
      success: true,
      message: 'Basic test endpoint working',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('universal/test')
  async testUniversalIndex() {
    this.logger.log('🧪 GET /universal/test - Testing universal market index');
    
    try {
      this.logger.log('🔄 Testing platform orchestrator...');
      const markets = await this.platformOrchestrator.fetchAllMarketsFromAllPlatforms();
      
      this.logger.log(`✅ Universal index test successful: ${markets.length} markets fetched`);
      
      return {
        success: true,
        message: 'Universal market index test completed',
        marketsCount: markets.length,
        platforms: markets.reduce((acc, market) => {
          acc[market.platform] = (acc[market.platform] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        sampleMarkets: markets.slice(0, 5).map(market => ({
          id: market.externalId,
          platform: market.platform,
          title: market.title,
          status: market.status,
          category: market.category,
        })),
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
    this.logger.log(`🔍 GET /universal/search/${query} - Searching universal markets`);
    
    try {
      const results = await this.platformOrchestrator.searchMarketsAcrossAllPlatforms(query, 20);
      
      this.logger.log(`✅ Universal search completed: ${results.length} results for "${query}"`);
      
      return {
        success: true,
        query,
        resultsCount: results.length,
        results: results.map(market => ({
          id: market.externalId,
          platform: market.platform,
          title: market.title,
          status: market.status,
          category: market.category,
          url: market.url,
        })),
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
}
