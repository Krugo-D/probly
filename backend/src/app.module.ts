import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MarketsController } from './markets/markets.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [MarketsController],
  providers: [],
})
export class AppModule {}
