"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var KalshiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KalshiService = void 0;
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
let KalshiService = KalshiService_1 = class KalshiService {
    constructor(httpService) {
        this.httpService = httpService;
        this.logger = new common_1.Logger(KalshiService_1.name);
        this.baseUrl = 'https://api.elections.kalshi.com/trade-api/v2';
    }
    async fetchMarket(marketId) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.baseUrl}/markets/${marketId}`));
            const market = response.data.market;
            const yesPrice = market.yes_price;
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
        }
        catch (error) {
            this.logger.error(`Failed to fetch Kalshi market ${marketId}:`, error.message);
            return null;
        }
    }
    async fetchMarkets(marketIds) {
        const markets = [];
        for (const marketId of marketIds) {
            const market = await this.fetchMarket(marketId);
            if (market) {
                markets.push(market);
            }
        }
        return markets;
    }
    slugify(input) {
        return input
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
    }
    async findMarketByPriceThreshold(seriesTicker, targetPrice) {
        try {
            this.logger.log(`Searching for ${seriesTicker} market with price threshold $${targetPrice}`);
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.baseUrl}/markets?series_ticker=${seriesTicker}&status=open`));
            let bestMatch = null;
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
            const yesPrice = bestMatch.last_price;
            const noPrice = 100 - yesPrice;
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
        }
        catch (error) {
            this.logger.error(`Failed to find market by price threshold in series ${seriesTicker}:`, error.message);
            return null;
        }
    }
};
exports.KalshiService = KalshiService;
exports.KalshiService = KalshiService = KalshiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService])
], KalshiService);
//# sourceMappingURL=kalshi.service.js.map