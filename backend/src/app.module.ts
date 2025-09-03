import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { MarketsController } from './markets/markets.controller';
// import { DatabaseModule } from './database/database.module';
import { PolymarketPlatformService } from './platform-services/polymarket-platform.service';
import { KalshiPlatformService } from './platform-services/kalshi-platform.service';
import { ManifoldPlatformService } from './platform-services/manifold-platform.service';
import { PlatformOrchestratorService } from './platform-services/platform-orchestrator.service';
// import { MarketSyncService } from './markets/market-sync.service';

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
    PolymarketPlatformService,
    KalshiPlatformService,
    ManifoldPlatformService,
    PlatformOrchestratorService,
    // MarketSyncService, // Temporarily disabled for testing
  ],
})
export class AppModule {}
