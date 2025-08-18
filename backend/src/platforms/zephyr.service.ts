import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
// const cheerio = require('cheerio'); // Removed due to dependency conflicts
import * as puppeteer from 'puppeteer';
import { PlatformMarket } from './kalshi.service';

export interface ZephyrMarketData {
  id: string;
  question: string;
  yesPrice: number; // percentage 0-100
  noPrice: number; // percentage 0-100
  volume: number;
  status: string;
  endDate: string;
  url: string;
}

@Injectable()
export class ZephyrService {
  private readonly logger = new Logger(ZephyrService.name);
  private readonly baseUrl = 'https://zephyr.digital';
  private browser: puppeteer.Browser | null = null;

  // No hardcoded market data - all data must come from real API/scraping
  private readonly knownMarkets: Map<string, ZephyrMarketData> = new Map();

  constructor(private readonly httpService: HttpService) {}

  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Primary method to fetch market data - uses multiple strategies
   */
  async fetchMarket(marketId: string): Promise<PlatformMarket | null> {
    this.logger.log(`Fetching Zephyr market: ${marketId}`);

    // Strategy 1: Check hardcoded known markets first
    const knownMarket = this.knownMarkets.get(marketId);
    if (knownMarket) {
      this.logger.log(`Using known market data for ${marketId}`);
      return this.convertToPlatformMarket(knownMarket);
    }

    // Strategy 2: Try web scraping with puppeteer
    try {
      const scrapedMarket = await this.scrapeMarketWithPuppeteer(marketId);
      if (scrapedMarket) {
        return this.convertToPlatformMarket(scrapedMarket);
      }
    } catch (error) {
      this.logger.warn(`Puppeteer scraping failed for ${marketId}:`, error.message);
    }

    // Strategy 3: Try simple HTTP scraping with cheerio
    try {
      const scrapedMarket = await this.scrapeMarketWithHttp(marketId);
      if (scrapedMarket) {
        return this.convertToPlatformMarket(scrapedMarket);
      }
    } catch (error) {
      this.logger.warn(`HTTP scraping failed for ${marketId}:`, error.message);
    }

    this.logger.error(`Failed to fetch Zephyr market ${marketId} with all strategies`);
    return null;
  }

  /**
   * Search for markets by topic (limited to known markets for now)
   */
  async searchMarkets(query: string): Promise<ZephyrMarketData[]> {
    const results: ZephyrMarketData[] = [];
    
    for (const [key, market] of this.knownMarkets) {
      if (market.question.toLowerCase().includes(query.toLowerCase())) {
        results.push(market);
      }
    }

    return results;
  }

  /**
   * Find Ukraine/Russia ceasefire markets
   */
  async findCeasefireMarkets(): Promise<ZephyrMarketData[]> {
    return this.searchMarkets('ukraine russia ceasefire');
  }

  /**
   * Strategy 2: Web scraping with Puppeteer (handles JavaScript rendering)
   */
  private async scrapeMarketWithPuppeteer(marketId: string): Promise<ZephyrMarketData | null> {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    }

    const page = await this.browser.newPage();
    
    try {
      // Construct URL based on known pattern
      const url = `${this.baseUrl}/markets/view/${marketId}/`;
      
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      // Extract market data from the rendered page
      const marketData = await page.evaluate(() => {
        // Look for market data in the DOM
        const titleElement = document.querySelector('.bb-view .title, .bb-view .h, h1, h2');
        const ratesElement = document.querySelector('.bb-rates');
        const volumeElement = document.querySelector('.volume');
        const statusElement = document.querySelector('.bb-state, .status');

        if (!titleElement) return null;

        const title = titleElement.textContent?.trim();
        
        // Extract YES/NO percentages from rates
        let yesPrice = 50;
        let noPrice = 50;
        
        if (ratesElement) {
          const yesElement = ratesElement.querySelector('.v-yes');
          const noElement = ratesElement.querySelector('.v-no');
          
          if (yesElement) {
            const yesText = yesElement.textContent?.replace('%', '');
            yesPrice = parseFloat(yesText || '50');
          }
          
          if (noElement) {
            const noText = noElement.textContent?.replace('%', '');
            noPrice = parseFloat(noText || '50');
          }
        }

        // Extract volume if available
        let volume = 0;
        if (volumeElement) {
          const volumeText = volumeElement.textContent?.replace(/[$,]/g, '');
          volume = parseFloat(volumeText || '0');
        }

        // Extract status
        const status = statusElement?.textContent?.toLowerCase() || 'unknown';

        return {
          title,
          yesPrice,
          noPrice,
          volume,
          status,
        };
      });

      if (marketData && marketData.title) {
        return {
          id: marketId,
          question: marketData.title,
          yesPrice: marketData.yesPrice,
          noPrice: marketData.noPrice,
          volume: marketData.volume,
          status: marketData.status,
          endDate: '2025-12-31', // Default end date
          url: `${this.baseUrl}/markets/view/${marketId}/`,
        };
      }

      return null;
    } finally {
      await page.close();
    }
  }

  /**
   * Strategy 3: Simple HTTP scraping fallback (disabled due to dependency issues)
   */
  private async scrapeMarketWithHttp(marketId: string): Promise<ZephyrMarketData | null> {
    this.logger.warn(`HTTP scraping with cheerio disabled due to dependency conflicts for market ${marketId}`);
    return null;
  }

  /**
   * Convert ZephyrMarketData to PlatformMarket format
   */
  private convertToPlatformMarket(zephyrMarket: ZephyrMarketData): PlatformMarket {
    return {
      id: zephyrMarket.id,
      title: zephyrMarket.question,
      yesPrice: zephyrMarket.yesPrice, // Zephyr already uses 0-100 scale
      noPrice: zephyrMarket.noPrice,
      volume: zephyrMarket.volume,
      platform: 'Zephyr',
      url: zephyrMarket.url,
      lastUpdated: new Date(),
    };
  }

  /**
   * Add a new known market manually (for testing and known markets)
   */
  addKnownMarket(key: string, market: ZephyrMarketData): void {
    this.knownMarkets.set(key, market);
    this.logger.log(`Added known market: ${key} - ${market.question}`);
  }

  /**
   * Update market prices for known markets (manual price updates)
   */
  updateMarketPrices(marketKey: string, yesPrice: number, noPrice: number): boolean {
    const market = this.knownMarkets.get(marketKey);
    if (market) {
      market.yesPrice = yesPrice;
      market.noPrice = noPrice;
      this.knownMarkets.set(marketKey, market);
      this.logger.log(`Updated prices for ${marketKey}: YES ${yesPrice}%, NO ${noPrice}%`);
      return true;
    }
    return false;
  }

  /**
   * Get all known markets
   */
  getKnownMarkets(): ZephyrMarketData[] {
    return Array.from(this.knownMarkets.values());
  }
}
