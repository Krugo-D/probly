import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { HttpModule } from '@nestjs/axios';
import { MarketAggregationService } from './markets/market-aggregation.service';
import { MarketsController } from './markets/markets.controller';
import { MarketsService } from './markets/markets.service';
import { KalshiService } from './platforms/kalshi.service';
import { PolymarketService } from './platforms/polymarket.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HttpModule,
  ],
  controllers: [MarketsController],
  providers: [
    MarketsService,
    KalshiService,
    PolymarketService,
    MarketAggregationService,
  ],
})
export class AppModule {}
