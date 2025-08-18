import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { PlatformMarket } from './kalshi.service';

interface PolymarketEventResponseItem {
  id: string;
  slug: string;
  title: string;
  markets: Array<{
    id: string;
    slug: string;
    question: string;
    outcomes: string; // JSON string: ["Yes","No"]
    outcomePrices: string; // JSON string: ["0.44","0.56"]
    volume: string; // numeric string
    active: boolean;
    closed: boolean;
  }>;
}

interface PolymarketMarketResponse {
  id: string;
  slug: string;
  question: string;
  outcomes: string; // JSON string: ["Yes","No"]
  outcomePrices: string; // JSON string: ["0.44","0.56"]
  volume: string; // numeric string
  active: boolean;
  closed: boolean;
  groupItemTitle?: string; // For markets within a group
}

@Injectable()
export class PolymarketService {
  private readonly logger = new Logger(PolymarketService.name);
  private readonly baseUrl = 'https://gamma-api.polymarket.com';

  constructor(private readonly httpService: HttpService) {}

  async fetchMarket(marketId: string): Promise<PlatformMarket | null> {
    try {
      this.logger.log(`Fetching Polymarket market by ID: ${marketId}`);
      
      // Try to find the market by slug/ID
      const response = await firstValueFrom(
        this.httpService.get<PolymarketMarketResponse[]>(`${this.baseUrl}/markets?slug=${marketId}`)
      );

      const markets = response.data;
      const targetMarket = markets.find(m => m.slug === marketId);

      if (!targetMarket) {
        this.logger.warn(`Polymarket market not found: ${marketId}`);
        return null;
      }

      if (!targetMarket.active || targetMarket.closed) {
        this.logger.warn(`Polymarket market is not active: ${marketId}`);
      }

      let yes = 0;
      let no = 0;
      try {
        const prices = JSON.parse(targetMarket.outcomePrices) as [string, string];
        yes = Math.round(parseFloat(prices[0]) * 100);
        no = Math.round(parseFloat(prices[1]) * 100);
      } catch (e) {
        this.logger.error(`Failed to parse Polymarket outcomePrices for ${targetMarket.slug}: ${targetMarket.outcomePrices}`);
        return null;
      }

      const volume = Number(targetMarket.volume ?? 0);

      // Detect if market is resolved (extreme prices or closed status)
      const isResolved = targetMarket.closed || yes === 100 || yes === 0;
      const resolvedOutcome = isResolved ? (yes === 100 ? 'yes' : yes === 0 ? 'no' : undefined) : undefined;

      return {
        id: targetMarket.slug,
        title: targetMarket.question,
        yesPrice: yes,
        noPrice: no,
        volume,
        platform: 'Polymarket',
        url: `https://polymarket.com/event/${targetMarket.slug}`,
        lastUpdated: new Date(),
        isResolved,
        resolvedOutcome,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch Polymarket market ${marketId}:`, error.message);
      return null;
    }
  }

  /**
   * Find a market within an event (by slug) that matches a given price threshold, e.g. $150,000
   */
  async findMarketByPriceThreshold(eventSlug: string, targetPriceUsd: number): Promise<PlatformMarket | null> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<PolymarketEventResponseItem[]>(`${this.baseUrl}/events`, {
          params: { slug: eventSlug },
        })
      );

      const events = response.data;
      if (!events || events.length === 0) {
        this.logger.warn(`Polymarket event not found for slug ${eventSlug}`);
        return null;
      }

      const event = events[0];
      const formatted = `$${targetPriceUsd.toLocaleString('en-US')}`; // e.g., $150,000

      // Prefer active/open markets; match by question text containing the formatted threshold
      const candidates = event.markets.filter(m => m.question.includes(formatted));
      if (candidates.length === 0) {
        this.logger.warn(`No markets matching threshold ${formatted} under event ${eventSlug}`);
        return null;
      }

      // Choose active and not closed if possible, else fallback to first
      const chosen = candidates.find(m => m.active && !m.closed) ?? candidates[0];

      // outcomePrices comes as a JSON string array of decimal strings in [0,1]
      let yes = 0;
      let no = 0;
      try {
        const prices = JSON.parse(chosen.outcomePrices) as [string, string];
        yes = Math.round(parseFloat(prices[0]) * 100);
        no = Math.round(parseFloat(prices[1]) * 100);
      } catch (e) {
        this.logger.error(`Failed to parse Polymarket outcomePrices for ${chosen.slug}: ${chosen.outcomePrices}`);
        return null;
      }

      const volume = Number(chosen.volume ?? 0);

      // Detect if market is resolved (extreme prices or closed status)
      const isResolved = chosen.closed || yes === 100 || yes === 0;
      const resolvedOutcome = isResolved ? (yes === 100 ? 'yes' : yes === 0 ? 'no' : undefined) : undefined;

      return {
        id: chosen.slug,
        title: chosen.question,
        yesPrice: yes,
        noPrice: no,
        volume,
        platform: 'Polymarket',
        url: `https://polymarket.com/event/${event.slug}`,
        lastUpdated: new Date(),
        isResolved,
        resolvedOutcome,
      };
    } catch (error) {
      this.logger.error(`Failed to find Polymarket market for event ${eventSlug}:`, error.message);
      return null;
    }
  }
}
