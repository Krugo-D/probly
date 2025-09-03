import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { MarketAggregationService } from './markets/market-aggregation.service';
import { MarketsController } from './markets/markets.controller';
import { MarketsService } from './markets/markets.service';
import { KalshiService } from './platforms/kalshi.service';
import { ManifoldService } from './platforms/manifold.service';
import { PolymarketService } from './platforms/polymarket.service';
import { ZephyrService } from './platforms/zephyr.service';
// import { DatabaseModule } from './database/database.module';
import { KalshiPlatformService } from './platform-services/kalshi-platform.service';
import { ManifoldPlatformService } from './platform-services/manifold-platform.service';
import { PlatformOrchestratorService } from './platform-services/platform-orchestrator.service';
import { PolymarketPlatformService } from './platform-services/polymarket-platform.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HttpModule,
    // DatabaseModule, // Temporarily disabled for testing
  ],
  controllers: [MarketsController],
  providers: [
    MarketsService,
    KalshiService,
    PolymarketService,
    ManifoldService,
    ZephyrService,
    MarketAggregationService,
    PolymarketPlatformService,
    KalshiPlatformService,
    ManifoldPlatformService,
    PlatformOrchestratorService,
  ],
})
export class AppModule {}
