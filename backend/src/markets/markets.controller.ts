import { Controller, Get, Post, Param, Logger } from '@nestjs/common';
import { MarketsService } from './markets.service';
import { PlatformOrchestratorService } from '../platform-services/platform-orchestrator.service';

@Controller('markets')
export class MarketsController {
  private readonly logger = new Logger(MarketsController.name);

  constructor(
    private readonly marketsService: MarketsService,
    private readonly platformOrchestrator: PlatformOrchestratorService,
  ) {}

  @Get()
  async getMarkets() {
    this.logger.log('📊 GET /markets - Fetching markets from legacy service');
    return this.marketsService.getMarkets();
  }

  @Get('status')
  async getStatus() {
    this.logger.log('📊 GET /markets/status - Fetching market status');
    const lastUpdate = this.marketsService.getLastUpdate();
    return {
      lastUpdate: lastUpdate?.toISOString() || null,
      marketsCount: (await this.marketsService.getMarkets()).length,
    };
  }

  @Post('update')
  async updateMarkets() {
    this.logger.log('🔄 POST /markets/update - Manual market update triggered');
    await this.marketsService.updateMarkets();
    return { message: 'Market update completed' };
  }

  // New universal index endpoints - must come before :id route
  @Get('universal/test')
  async testUniversalIndex() {
    this.logger.log('🧪 GET /markets/universal/test - Testing universal market index');
    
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
        message: 'Universal market index test failed',
        error: error.message,
      };
    }
  }

  @Get('universal/search/:query')
  async searchUniversalMarkets(@Param('query') query: string) {
    this.logger.log(`🔍 GET /markets/universal/search/${query} - Searching universal markets`);
    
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

  @Get(':id')
  async getMarket(@Param('id') id: string) {
    this.logger.log(`📊 GET /markets/${id} - Fetching specific market`);
    return this.marketsService.getMarket(id);
  }
}
