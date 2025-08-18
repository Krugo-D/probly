import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Market, MarketAggregationService } from './market-aggregation.service';

@Injectable()
export class MarketsService {
  private readonly logger = new Logger(MarketsService.name);

  constructor(private readonly marketAggregationService: MarketAggregationService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleCron() {
    this.logger.log('Automatic market update triggered by cron job');
    await this.updateMarkets();
  }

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
