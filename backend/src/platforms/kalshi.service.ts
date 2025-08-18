import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

export interface PlatformMarket {
  id: string;
  title: string;
  yesPrice: number; // in cents
  noPrice: number; // in cents
  volume: number;
  platform: string;
  url: string;
  lastUpdated: Date;
  isResolved?: boolean; // true if market is resolved
  resolvedOutcome?: 'yes' | 'no'; // which outcome won
}

export interface KalshiMarketResponse {
  market: {
    ticker: string;
    title: string;
    last_price: number;
    volume: number;
    status: string;
  };
}

export interface KalshiSeriesResponse {
  markets: Array<{
    ticker: string;
    title: string;
    subtitle: string;
    last_price: number;
    volume: number;
    status: string;
    floor_strike: number;
  }>;
}

@Injectable()
export class KalshiService {
  private readonly logger = new Logger(KalshiService.name);
  private readonly baseUrl = 'https://api.elections.kalshi.com/trade-api/v2';

  constructor(private readonly httpService: HttpService) {}

  async fetchMarket(marketId: string): Promise<PlatformMarket | null> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<KalshiMarketResponse>(`${this.baseUrl}/markets/${marketId}`)
      );

      const market = response.data.market;

      // Kalshi provides last_price, no_price is 100 - last_price
      const yesPrice = market.last_price;
      const noPrice = 100 - yesPrice;

      return {
        id: market.ticker,
        title: market.title,
        yesPrice,
        noPrice,
        volume: market.volume,
        platform: 'Kalshi',
        url: `https://kalshi.com/markets/${market.ticker}`,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error(`Failed to fetch Kalshi market ${marketId}:`, error.message);
      return null;
    }
  }

  async fetchMarkets(marketIds: string[]): Promise<PlatformMarket[]> {
    const markets: PlatformMarket[] = [];

    for (const marketId of marketIds) {
      const market = await this.fetchMarket(marketId);
      if (market) {
        markets.push(market);
      }
    }

    return markets;
  }

  private slugify(input: string): string {
    return input
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  async findMarketByPlayer(seriesTicker: string, playerName: string): Promise<PlatformMarket | null> {
    try {
      this.logger.log(`Searching for ${playerName} in series ${seriesTicker}`);
      
      const response = await firstValueFrom(
        this.httpService.get<KalshiSeriesResponse>(`${this.baseUrl}/markets?series_ticker=${seriesTicker}&status=open`)
      );

      // Find the market that mentions the specific player
      const targetMarket = response.data.markets.find(market => 
        market.title.toLowerCase().includes(playerName.toLowerCase()) ||
        market.subtitle.toLowerCase().includes(playerName.toLowerCase())
      );

      if (!targetMarket) {
        this.logger.warn(`No market found for ${playerName} in series ${seriesTicker}`);
        return null;
      }

      this.logger.log(`Found ${playerName} market: ${targetMarket.title} (${targetMarket.ticker}) - Yes: ${targetMarket.last_price}¢`);

      const yesPrice = targetMarket.last_price;
      const noPrice = 100 - yesPrice;

      // Detect if market is resolved
      const isResolved = targetMarket.status === 'closed' || yesPrice === 100 || yesPrice === 0;
      const resolvedOutcome = isResolved ? (yesPrice === 100 ? 'yes' : yesPrice === 0 ? 'no' : undefined) : undefined;

      const seriesSlug = this.slugify(targetMarket.title);
      const seriesPath = `${seriesTicker.toLowerCase()}/${seriesSlug}`;

      return {
        id: targetMarket.ticker,
        title: targetMarket.title,
        yesPrice,
        noPrice,
        volume: targetMarket.volume,
        platform: 'Kalshi',
        url: `https://kalshi.com/markets/${seriesPath}`,
        lastUpdated: new Date(),
        isResolved,
        resolvedOutcome,
      };
    } catch (error) {
      this.logger.error(`Failed to find ${playerName} market in series ${seriesTicker}:`, error.message);
      return null;
    }
  }

  async findMarketByPriceThreshold(seriesTicker: string, targetPrice: number): Promise<PlatformMarket | null> {
    try {
      this.logger.log(`Searching for ${seriesTicker} market with price threshold $${targetPrice}`);
      
      const response = await firstValueFrom(
        this.httpService.get<KalshiSeriesResponse>(`${this.baseUrl}/markets?series_ticker=${seriesTicker}&status=open`)
      );

      // Find the market closest to our target price
      let bestMatch: any = null;
      let bestDifference = Infinity;

      for (const market of response.data.markets) {
        const marketPrice = market.floor_strike;
        const difference = Math.abs(marketPrice - targetPrice);
        
        if (difference < bestDifference) {
          bestDifference = difference;
          bestMatch = market;
        }
      }

      if (!bestMatch) {
        this.logger.warn(`No markets found in series ${seriesTicker}`);
        return null;
      }

      this.logger.log(`Found best match: ${bestMatch.subtitle} (${bestMatch.ticker}) - Price: $${bestMatch.floor_strike}, Yes: ${bestMatch.last_price}¢`);

      // Kalshi provides yes_price, no_price is 100 - yes_price
      const yesPrice = bestMatch.last_price;
      const noPrice = 100 - yesPrice;

      // Detect if market is resolved (status closed or extreme prices)
      const isResolved = bestMatch.status === 'closed' || yesPrice === 100 || yesPrice === 0;
      const resolvedOutcome = isResolved ? (yesPrice === 100 ? 'yes' : yesPrice === 0 ? 'no' : undefined) : undefined;

      const seriesSlug = this.slugify(bestMatch.title);
      const seriesPath = `${seriesTicker.toLowerCase()}/${seriesSlug}`;

      return {
        id: bestMatch.ticker,
        title: bestMatch.title,
        yesPrice,
        noPrice,
        volume: bestMatch.volume,
        platform: 'Kalshi',
        url: `https://kalshi.com/markets/${seriesPath}`,
        lastUpdated: new Date(),
        isResolved,
        resolvedOutcome,
      };
    } catch (error) {
      this.logger.error(`Failed to find market by price threshold in series ${seriesTicker}:`, error.message);
      return null;
    }
  }
}
