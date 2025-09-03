import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Market } from './entities/market.entity';
import { MarketOutcome } from './entities/market-outcome.entity';
import { MarketPerformance } from './entities/market-performance.entity';
import { PlatformPerformance } from './entities/platform-performance.entity';
import { MarketMatch } from './entities/market-match.entity';
import { MarketCategory } from './entities/market-category.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        // Use DATABASE_URL from Railway in production, fallback to individual env vars
        const databaseUrl = configService.get('DATABASE_URL');
        
        if (databaseUrl) {
          // Production: Use Railway's DATABASE_URL
          return {
            type: 'postgres',
            url: databaseUrl,
            entities: [
              Market,
              MarketOutcome,
              MarketPerformance,
              PlatformPerformance,
              MarketMatch,
              MarketCategory,
            ],
            synchronize: false, // Temporarily disabled to prevent schema conflicts
            logging: configService.get('NODE_ENV') === 'development',
            ssl: { rejectUnauthorized: false },
            extra: {
              max: 20,
              connectionTimeoutMillis: 30000,
              idleTimeoutMillis: 30000,
            },
          };
        } else {
          // Development: Use individual environment variables
          return {
            type: 'postgres',
            host: configService.get('DB_HOST', 'localhost'),
            port: configService.get('DB_PORT', 5432),
            username: configService.get('DB_USERNAME', 'postgres'),
            password: configService.get('DB_PASSWORD', 'postgres'),
            database: configService.get('DB_NAME', 'probly'),
            entities: [
              Market,
              MarketOutcome,
              MarketPerformance,
              PlatformPerformance,
              MarketMatch,
              MarketCategory,
            ],
            synchronize: false, // Temporarily disabled to prevent schema conflicts
            logging: configService.get('NODE_ENV') === 'development',
            extra: {
              max: 20,
              connectionTimeoutMillis: 30000,
              idleTimeoutMillis: 30000,
            },
          };
        }
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([
      Market,
      MarketOutcome,
      MarketPerformance,
      PlatformPerformance,
      MarketMatch,
      MarketCategory,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
