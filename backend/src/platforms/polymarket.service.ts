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
  outcomes: string; // JSON string: ["Yes","No"] or ["Player1","Player2","Player3",...]
  outcomePrices: string; // JSON string: ["0.44","0.56"] or multi-outcome prices
  volume: string; // numeric string
  active: boolean;
  closed: boolean;
  groupItemTitle?: string; // For markets within a group
}

interface PolymarketEventResponse {
  id: string;
  slug: string;
  title: string;
  markets: PolymarketMarketResponse[];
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
   * Extract a specific player's odds from a multi-outcome market
   */
  async findPlayerInMultiOutcomeMarket(eventSlug: string, playerName: string): Promise<PlatformMarket | null> {
    try {
      this.logger.log(`Searching for ${playerName} in multi-outcome event: ${eventSlug}`);
      
      // Fetch the event data
      const response = await firstValueFrom(
        this.httpService.get<PolymarketEventResponse>(`${this.baseUrl}/events/${eventSlug}`)
      );

      const event = response.data;
      if (!event || !event.markets || event.markets.length === 0) {
        this.logger.warn(`No markets found in event ${eventSlug}`);
        return null;
      }

      // Look for the main multi-outcome market (usually the first one)
      const market = event.markets[0];
      
      if (!market.active || market.closed) {
        this.logger.warn(`Market is not active in event ${eventSlug}`);
      }

      let outcomes: string[] = [];
      let prices: string[] = [];
      
      try {
        outcomes = JSON.parse(market.outcomes);
        prices = JSON.parse(market.outcomePrices);
      } catch (e) {
        this.logger.error(`Failed to parse market data for ${eventSlug}:`, e.message);
        return null;
      }

      // Find the player in the outcomes
      const playerIndex = outcomes.findIndex(outcome => 
        outcome.toLowerCase().includes(playerName.toLowerCase())
      );

      if (playerIndex === -1) {
        this.logger.warn(`Player ${playerName} not found in outcomes: ${outcomes.join(', ')}`);
        return null;
      }

      const playerOutcome = outcomes[playerIndex];
      const playerPrice = parseFloat(prices[playerIndex]);
      
      // Convert to percentage (multiply by 100 and round)
      const yesPrice = Math.round(playerPrice * 100);
      const noPrice = 100 - yesPrice;

      this.logger.log(`Found ${playerName} in ${eventSlug}: ${playerOutcome} at ${yesPrice}%`);

      const volume = Number(market.volume ?? 0);

      // Detect if market is resolved
      const isResolved = market.closed || yesPrice === 100 || yesPrice === 0;
      const resolvedOutcome = isResolved ? (yesPrice === 100 ? 'yes' : yesPrice === 0 ? 'no' : undefined) : undefined;

      return {
        id: `${market.slug}-${playerName.toLowerCase().replace(/\s+/g, '-')}`,
        title: `${playerName} - ${event.title}`,
        yesPrice,
        noPrice,
        volume,
        platform: 'Polymarket',
        url: `https://polymarket.com/event/${eventSlug}`,
        lastUpdated: new Date(),
        isResolved,
        resolvedOutcome,
      };
    } catch (error) {
      this.logger.error(`Failed to find ${playerName} in multi-outcome event ${eventSlug}:`, error.message);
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
