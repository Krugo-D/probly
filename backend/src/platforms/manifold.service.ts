import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { PlatformMarket } from './kalshi.service';

export interface ManifoldMarketResponse {
  id: string;
  question: string;
  outcomeType: string;
  probability: number;
  volume24Hours?: number;
  volume?: number;
  closeTime: number;
  isResolved: boolean;
  url?: string;
  slug?: string;
  pool?: {
    YES: number;
    NO: number;
  };
}

@Injectable()
export class ManifoldService {
  private readonly logger = new Logger(ManifoldService.name);
  private readonly baseUrl = 'https://manifold.markets/api/v0';

  constructor(private readonly httpService: HttpService) {}

  async fetchMarket(marketId: string): Promise<PlatformMarket | null> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<ManifoldMarketResponse>(`${this.baseUrl}/market/${marketId}`)
      );

      const market = response.data;

      if (market.outcomeType !== 'BINARY') {
        this.logger.warn(`Market ${marketId} is not binary: ${market.outcomeType}`);
        return null;
      }

      if (market.isResolved) {
        this.logger.warn(`Market ${marketId} is already resolved`);
        return null;
      }

      const yesPrice = Math.round(market.probability * 100);
      const noPrice = 100 - yesPrice;

      return {
        id: market.id,
        title: market.question,
        yesPrice,
        noPrice,
        volume: market.volume ?? market.volume24Hours ?? 0,
        platform: 'Manifold',
        url: market.url ?? `https://manifold.markets/market/${market.id}`,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error(`Failed to fetch Manifold market ${marketId}:`, error);
      return null;
    }
  }

  async searchMarkets(query: string, limit: number = 100): Promise<ManifoldMarketResponse[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<ManifoldMarketResponse[]>(`${this.baseUrl}/markets?limit=${limit}`)
      );

      return response.data.filter(market =>
        market.outcomeType === 'BINARY' &&
        !market.isResolved &&
        market.question.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      this.logger.error(`Failed to search Manifold markets for "${query}":`, error);
      return [];
    }
  }

  async findBitcoinMarkets(): Promise<ManifoldMarketResponse[]> {
    try {
      const bitcoinMarkets = await this.searchMarkets('bitcoin', 500);
      return bitcoinMarkets.filter(market =>
        market.question.toLowerCase().includes('bitcoin') &&
        (market.question.toLowerCase().includes('price') ||
         market.question.toLowerCase().includes('$') ||
         market.question.toLowerCase().includes('above') ||
         market.question.toLowerCase().includes('below') ||
         market.question.toLowerCase().includes('dip') ||
         market.question.toLowerCase().includes('reach'))
      );
    } catch (error) {
      this.logger.error('Failed to find Bitcoin markets on Manifold:', error);
      return [];
    }
  }
}
