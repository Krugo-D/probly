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
var MarketAggregationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketAggregationService = void 0;
const common_1 = require("@nestjs/common");
const kalshi_service_1 = require("../platforms/kalshi.service");
const polymarket_service_1 = require("../platforms/polymarket.service");
let MarketAggregationService = MarketAggregationService_1 = class MarketAggregationService {
    constructor(kalshiService, polymarketService) {
        this.kalshiService = kalshiService;
        this.polymarketService = polymarketService;
        this.logger = new common_1.Logger(MarketAggregationService_1.name);
        this.cachedMarkets = [];
        this.lastUpdate = null;
        this.marketMappings = [
            {
                id: 'bitcoin-150k-2025',
                title: 'Bitcoin >$150k in 2025',
                description: 'Will Bitcoin reach above $150,000 in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 150000 },
                    polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 150000 },
                },
            },
        ];
    }
    async updateMarkets() {
        try {
            this.logger.log(`Starting market update for ${this.marketMappings.length} configured markets...`);
            const markets = [];
            for (const mapping of this.marketMappings) {
                this.logger.log(`Processing market: ${mapping.title}`);
                const market = await this.aggregateMarket(mapping);
                if (market) {
                    markets.push(market);
                    this.logger.log(`Successfully aggregated market: ${market.title} with ${market.platforms.length} platforms`);
                }
                else {
                    this.logger.warn(`Failed to aggregate market: ${mapping.title}`);
                }
            }
            this.cachedMarkets = markets;
            this.lastUpdate = new Date();
            this.logger.log(`Market update completed. ${markets.length} markets available.`);
        }
        catch (error) {
            this.logger.error('Failed to update markets:', error.message);
            throw error;
        }
    }
    async aggregateMarket(mapping) {
        try {
            this.logger.log(`Fetching Kalshi market in series ${mapping.platforms.kalshi.seriesTicker} for price $${mapping.platforms.kalshi.targetPrice}`);
            const kalshiMarket = await this.kalshiService.findMarketByPriceThreshold(mapping.platforms.kalshi.seriesTicker, mapping.platforms.kalshi.targetPrice);
            this.logger.log(`Fetching Polymarket event ${mapping.platforms.polymarket.eventSlug} for price $${mapping.platforms.polymarket.targetPrice}`);
            const polymarketMarket = await this.polymarketService.findMarketByPriceThreshold(mapping.platforms.polymarket.eventSlug, mapping.platforms.polymarket.targetPrice);
            const platforms = [];
            if (kalshiMarket) {
                platforms.push(kalshiMarket);
                this.logger.log(`Kalshi market loaded: ${kalshiMarket.title} - Yes: ${kalshiMarket.yesPrice}¢, No: ${kalshiMarket.noPrice}¢, Volume: ${kalshiMarket.volume}`);
            }
            if (polymarketMarket) {
                platforms.push(polymarketMarket);
                this.logger.log(`Polymarket market loaded: ${polymarketMarket.title} - Yes: ${polymarketMarket.yesPrice}¢, No: ${polymarketMarket.noPrice}¢, Volume: ${polymarketMarket.volume}`);
            }
            if (platforms.length === 0) {
                this.logger.warn(`No platform data available for market: ${mapping.title}`);
                return null;
            }
            const bestYesOdds = platforms.reduce((best, current) => current.yesPrice > best.yesPrice ? current : best);
            const bestNoOdds = platforms.reduce((best, current) => current.noPrice > best.noPrice ? current : best);
            const totalVolume = platforms.reduce((sum, platform) => sum + platform.volume, 0);
            return {
                id: mapping.id,
                title: mapping.title,
                description: mapping.description,
                platforms,
                bestYesOdds,
                bestNoOdds,
                totalVolume,
            };
        }
        catch (error) {
            this.logger.error(`Failed to aggregate market ${mapping.id}:`, error.message);
            return null;
        }
    }
    getMarkets() {
        return this.cachedMarkets;
    }
    getMarket(id) {
        return this.cachedMarkets.find(market => market.id === id);
    }
    getLastUpdate() {
        return this.lastUpdate;
    }
};
exports.MarketAggregationService = MarketAggregationService;
exports.MarketAggregationService = MarketAggregationService = MarketAggregationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [kalshi_service_1.KalshiService,
        polymarket_service_1.PolymarketService])
], MarketAggregationService);
//# sourceMappingURL=market-aggregation.service.js.map