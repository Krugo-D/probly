import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PlatformOrchestratorService } from '../platform-services/platform-orchestrator.service';
import { Market, MarketStatus } from '../database/entities/market.entity';
import { MarketOutcome } from '../database/entities/market-outcome.entity';
import { MarketPerformance } from '../database/entities/market-performance.entity';
import { PlatformMarketData } from '../platform-services/base-platform.service';

type SyncAction = 'created' | 'updated' | 'skipped';

@Injectable()
export class MarketSyncService {
  private readonly logger = new Logger(MarketSyncService.name);

  constructor(
    private readonly platformOrchestrator: PlatformOrchestratorService,
    @InjectRepository(Market)
    private readonly marketRepository: Repository<Market>,
    @InjectRepository(MarketOutcome)
    private readonly marketOutcomeRepository: Repository<MarketOutcome>,
    @InjectRepository(MarketPerformance)
    private readonly marketPerformanceRepository: Repository<MarketPerformance>,
  ) {}

  /**
   * Cron job that runs every hour to sync markets from all platforms
   */
  @Cron(CronExpression.EVERY_HOUR)
  async syncMarketsFromAllPlatforms() {
    this.logger.log('🔄 Starting scheduled market sync from all platforms');
    
    try {
      const startTime = Date.now();
      
      // Fetch all markets from platform APIs
      const platformMarkets = await this.platformOrchestrator.fetchAllMarketsFromAllPlatforms();
      
      this.logger.log(`📊 Fetched ${platformMarkets.length} markets from APIs`);
      
      // Process and store each market
      const results = await this.processAndStoreMarkets(platformMarkets);
      
      const duration = Date.now() - startTime;
      
      this.logger.log(`✅ Market sync completed in ${duration}ms`);
      this.logger.log(`📈 Results: ${results.created} created, ${results.updated} updated, ${results.skipped} skipped`);
      
      return results;
    } catch (error) {
      this.logger.error('❌ Market sync failed:', error.message);
      throw error;
    }
  }

  /**
   * Manual market sync trigger
   */
  async manualSyncMarkets() {
    this.logger.log('🔄 Manual market sync triggered');
    return this.syncMarketsFromAllPlatforms();
  }

  /**
   * Process and store markets in the database
   */
  private async processAndStoreMarkets(platformMarkets: PlatformMarketData[]) {
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const platformMarket of platformMarkets) {
      try {
        const result = await this.processSingleMarket(platformMarket);
        
        switch (result.action) {
          case 'created':
            created++;
            break;
          case 'updated':
            updated++;
            break;
          case 'skipped':
            skipped++;
            break;
        }
      } catch (error) {
        this.logger.warn(`⚠️ Failed to process market ${platformMarket.externalId}:`, error.message);
        skipped++;
      }
    }

    return { created, updated, skipped };
  }

  /**
   * Process a single market and store it in the database
   */
  private async processSingleMarket(platformMarket: PlatformMarketData) {
    // Check if market already exists
    const existingMarket = await this.marketRepository.findOne({
      where: {
        externalId: platformMarket.externalId,
        platform: platformMarket.platform,
      },
    });

    if (existingMarket) {
      // Update existing market
      await this.updateExistingMarket(existingMarket, platformMarket);
      return { action: 'updated' as SyncAction, market: existingMarket };
    } else {
      // Create new market
      const newMarket = await this.createNewMarket(platformMarket);
      return { action: 'created' as SyncAction, market: newMarket };
    }
  }

  /**
   * Create a new market in the database
   */
  private async createNewMarket(platformMarket: PlatformMarketData): Promise<Market> {
    const market = this.marketRepository.create({
      externalId: platformMarket.externalId,
      platform: platformMarket.platform,
      title: platformMarket.title,
      description: platformMarket.description,
      category: platformMarket.category,
      subcategory: platformMarket.subcategory,
      status: platformMarket.status,
      outcomeType: platformMarket.outcomeType,
      url: platformMarket.url,
      closeTime: platformMarket.closeTime,
      resolvedAt: platformMarket.resolvedAt,
    });

    const savedMarket = await this.marketRepository.save(market);

    // Create market outcomes
    await this.createMarketOutcomes(savedMarket.id, platformMarket.outcomes);

    // Create initial performance data
    if (platformMarket.performance) {
      await this.createMarketPerformance(savedMarket.id, platformMarket.performance);
    }

    this.logger.debug(`✅ Created market: ${savedMarket.title} (${savedMarket.platform})`);
    return savedMarket;
  }

  /**
   * Update an existing market in the database
   */
  private async updateExistingMarket(existingMarket: Market, platformMarket: PlatformMarketData) {
    // Update market fields
    existingMarket.title = platformMarket.title;
    existingMarket.description = platformMarket.description;
    existingMarket.category = platformMarket.category;
    existingMarket.subcategory = platformMarket.subcategory;
    existingMarket.status = platformMarket.status;
    existingMarket.url = platformMarket.url;
    existingMarket.closeTime = platformMarket.closeTime;
    existingMarket.resolvedAt = platformMarket.resolvedAt;

    await this.marketRepository.save(existingMarket);

    // Update performance data if available
    if (platformMarket.performance) {
      await this.createMarketPerformance(existingMarket.id, platformMarket.performance);
    }

    this.logger.debug(`🔄 Updated market: ${existingMarket.title} (${existingMarket.platform})`);
  }

  /**
   * Create market outcomes for a market
   */
  private async createMarketOutcomes(marketId: string, outcomes: PlatformMarketData['outcomes']) {
    for (const outcome of outcomes) {
      const marketOutcome = this.marketOutcomeRepository.create({
        marketId,
        outcomeName: outcome.name,
        outcomeOrder: outcome.order,
        isWinningOutcome: outcome.isWinning || false,
      });

      await this.marketOutcomeRepository.save(marketOutcome);
    }
  }

  /**
   * Create market performance data
   */
  private async createMarketPerformance(marketId: string, performance: PlatformMarketData['performance']) {
    const marketPerformance = this.marketPerformanceRepository.create({
      marketId,
      timestamp: new Date(),
      yesPrice: performance.yesPrice,
      noPrice: performance.noPrice,
      volume24h: performance.volume24h,
      volumeTotal: performance.volumeTotal,
      liquidity: performance.liquidity,
    });

    await this.marketPerformanceRepository.save(marketPerformance);
  }

  /**
   * Get market statistics from database
   */
  async getMarketStatistics() {
    const totalMarkets = await this.marketRepository.count();
    const activeMarkets = await this.marketRepository.count({
      where: { status: MarketStatus.ACTIVE },
    });
    const marketsByPlatform = await this.marketRepository
      .createQueryBuilder('market')
      .select('market.platform', 'platform')
      .addSelect('COUNT(*)', 'count')
      .groupBy('market.platform')
      .getRawMany();

    return {
      totalMarkets,
      activeMarkets,
      marketsByPlatform: marketsByPlatform.reduce((acc, item) => {
        acc[item.platform] = parseInt(item.count);
        return acc;
      }, {} as Record<string, number>),
    };
  }

  /**
   * Search markets in database
   */
  async searchMarketsInDatabase(query: string, limit: number = 20) {
    const markets = await this.marketRepository
      .createQueryBuilder('market')
      .where('market.search_vector @@ plainto_tsquery(:query)', { query })
      .orWhere('market.title ILIKE :titleQuery', { titleQuery: `%${query}%` })
      .orWhere('market.description ILIKE :descQuery', { descQuery: `%${query}%` })
      .orderBy('market.created_at', 'DESC')
      .limit(limit)
      .getMany();

    return markets;
  }
}
