import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { MarketsController } from './markets/markets.controller';
import { PolymarketPlatformService } from './platform-services/polymarket-platform.service';
import { KalshiPlatformService } from './platform-services/kalshi-platform.service';
import { ManifoldPlatformService } from './platform-services/manifold-platform.service';
import { PlatformOrchestratorService } from './platform-services/platform-orchestrator.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HttpModule,
  ],
  controllers: [MarketsController],
  providers: [
    PolymarketPlatformService,
    KalshiPlatformService,
    ManifoldPlatformService,
    PlatformOrchestratorService,
  ],
})
export class AppModule {}
