import { Injectable, Logger } from '@nestjs/common';
import { Market, MarketAggregationService } from './market-aggregation.service';

@Injectable()
export class MarketsService {
  private readonly logger = new Logger(MarketsService.name);

  constructor(private readonly marketAggregationService: MarketAggregationService) {}

  // Temporarily disabled for testing - uncomment when ready for production
  // @Cron(CronExpression.EVERY_5_MINUTES)
  // async handleCron() {
  //   await this.updateMarkets();
  // }

  async updateMarkets(): Promise<void> {
    this.logger.log('Manual market update triggered');
    await this.marketAggregationService.updateMarkets();
  }

  async getMarkets(): Promise<Market[]> {
    return this.marketAggregationService.getMarkets();
  }

  async getMarket(id: string): Promise<Market | undefined> {
    return this.marketAggregationService.getMarket(id);
  }

  getLastUpdate(): Date | null {
    return this.marketAggregationService.getLastUpdate();
  }
}
