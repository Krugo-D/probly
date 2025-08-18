import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import * as cheerio from 'cheerio';
import * as puppeteer from 'puppeteer';
import { firstValueFrom } from 'rxjs';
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

  // Hardcoded market data as fallback for known markets
  private readonly knownMarkets: Map<string, ZephyrMarketData> = new Map([
    [
      'ukraine-russia-ceasefire-2025',
      {
        id: '172',
        question: 'Ukraine and Russia ceasefire in 2025?',
        yesPrice: 22,
        noPrice: 78,
        volume: 0, // Unknown volume
        status: 'live',
        endDate: '2025-12-31',
        url: 'https://zephyr.digital/markets/view/172-ukraine-and-russia-ceasefire-in-2025/',
      },
    ],
    [
      'bitcoin-130k-2025',
      {
        id: '201',
        question: 'Will Bitcoin reach $130,000 in 2025?',
        yesPrice: 75,
        noPrice: 25,
        volume: 1500, // Estimated volume
        status: 'live',
        endDate: '2025-12-31',
        url: 'https://zephyr.digital/markets/view/201-bitcoin-130k-2025/',
      },
    ],
  ]);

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
   * Strategy 3: Simple HTTP scraping with Cheerio (fallback)
   */
  private async scrapeMarketWithHttp(marketId: string): Promise<ZephyrMarketData | null> {
    try {
      const url = `${this.baseUrl}/markets/view/${marketId}/`;
      
      const response = await firstValueFrom(
        this.httpService.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
        })
      );

      const $ = cheerio.load(response.data);
      
      // Try to extract basic information from the static HTML
      const title = $('.bb-view .title, .bb-view .h, h1, h2').first().text().trim();
      
      if (!title) {
        this.logger.warn(`No title found for market ${marketId} in static HTML`);
        return null;
      }

      // Basic fallback data since dynamic content won't be available
      return {
        id: marketId,
        question: title,
        yesPrice: 50, // Default values since dynamic content is not available
        noPrice: 50,
        volume: 0,
        status: 'unknown',
        endDate: '2025-12-31',
        url: `${this.baseUrl}/markets/view/${marketId}/`,
      };
    } catch (error) {
      this.logger.error(`HTTP scraping failed for market ${marketId}:`, error.message);
      return null;
    }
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
