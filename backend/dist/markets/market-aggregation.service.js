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
const manifold_service_1 = require("../platforms/manifold.service");
const polymarket_service_1 = require("../platforms/polymarket.service");
const zephyr_service_1 = require("../platforms/zephyr.service");
let MarketAggregationService = MarketAggregationService_1 = class MarketAggregationService {
    constructor(kalshiService, polymarketService, manifoldService, zephyrService) {
        this.kalshiService = kalshiService;
        this.polymarketService = polymarketService;
        this.manifoldService = manifoldService;
        this.zephyrService = zephyrService;
        this.logger = new common_1.Logger(MarketAggregationService_1.name);
        this.cachedMarkets = [];
        this.lastUpdate = null;
        this.marketMappings = [
            {
                id: 'bitcoin-100k-2025',
                title: 'Bitcoin >$100k in 2025',
                description: 'Will Bitcoin reach above $100,000 in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 100000 },
                    polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 100000 },
                },
            },
            {
                id: 'bitcoin-125k-2025',
                title: 'Bitcoin >$125k in 2025',
                description: 'Will Bitcoin reach above $125,000 in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 125000 },
                    polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 125000 },
                },
            },
            {
                id: 'bitcoin-150k-2025',
                title: 'Bitcoin >$150k in 2025',
                description: 'Will Bitcoin reach above $150,000 in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 150000 },
                    polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 150000 },
                },
            },
            {
                id: 'bitcoin-175k-2025',
                title: 'Bitcoin >$175k in 2025',
                description: 'Will Bitcoin reach above $175,000 in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 175000 },
                    polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 175000 },
                },
            },
            {
                id: 'bitcoin-200k-2025',
                title: 'Bitcoin >$200k in 2025',
                description: 'Will Bitcoin reach above $200,000 in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 200000 },
                    polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 200000 },
                },
            },
            {
                id: 'bitcoin-130k-2025',
                title: 'Bitcoin >$130k in 2025',
                description: 'Will Bitcoin reach $130,000 in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'KXBTCMAXY', targetPrice: 130000 },
                    polymarket: { eventSlug: 'what-price-will-bitcoin-hit-in-2025', targetPrice: 130000 },
                    manifold: { marketId: 'ONAgpzSqqz', targetPrice: 130000 },
                },
            },
            {
                id: 'ukraine-ceasefire-2025',
                title: 'Ukraine-Russia Ceasefire in 2025',
                description: 'Will there be a ceasefire between Ukraine and Russia in 2025?',
                platforms: {
                    kalshi: { seriesTicker: 'UKRAINE', targetPrice: 1 },
                    polymarket: { eventSlug: 'ukraine-ceasefire-2025', targetPrice: 1 },
                    zephyr: { marketId: 'ukraine-russia-ceasefire-2025' },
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
            await this.findAndAddManifoldMarkets(markets);
            await this.findAndAddZephyrMarkets(markets);
            this.cachedMarkets = markets;
            this.lastUpdate = new Date();
            this.logger.log(`Market update completed. ${markets.length} markets available.`);
        }
        catch (error) {
            this.logger.error('Failed to update markets:', error.message);
            throw error;
        }
    }
    async findAndAddManifoldMarkets(existingMarkets) {
        try {
            this.logger.log('Searching for suitable Manifold markets to match with existing ones...');
            const bitcoinMarkets = await this.manifoldService.findBitcoinMarkets();
            this.logger.log(`Found ${bitcoinMarkets.length} Bitcoin-related markets on Manifold`);
            if (bitcoinMarkets.length > 0) {
                this.logger.log('Sample Bitcoin markets found:');
                bitcoinMarkets.slice(0, 3).forEach(m => {
                    this.logger.log(`- ${m.question} (ID: ${m.id}, Probability: ${m.probability}, Volume: ${m.volume24Hours})`);
                });
            }
            const isYearEnd2025 = (text) => {
                const q = text.toLowerCase();
                return (/dec\.?\s*31\s*,?\s*2025/.test(q) ||
                    /december\s*31\s*,?\s*2025/.test(q) ||
                    /by\s+the\s+end\s+of\s+2025/.test(q) ||
                    /by\s+eoy\s*2025/.test(q) ||
                    /end\s+of\s+2025/.test(q));
            };
            const matchesTargetPrice = (text, priceUsd) => {
                const q = text.replace(/[,\s]/g, '').toLowerCase();
                const kStr = `${Math.round(priceUsd / 1000)}k`;
                const numericStr = `${priceUsd}`;
                return (q.includes(`$${kStr}`) ||
                    q.includes(`${kStr}`) ||
                    q.includes(`$${numericStr}`) ||
                    q.includes(`${numericStr}`) ||
                    q.includes(`$${Math.round(priceUsd / 1000)}000`));
            };
            for (const mapping of this.marketMappings) {
                if (!mapping.platforms.manifold)
                    continue;
                const existingMarket = existingMarkets.find(m => m.id === mapping.id);
                if (!existingMarket)
                    continue;
                this.logger.log(`Processing specific Manifold market for ${mapping.title}: ${mapping.platforms.manifold.marketId}`);
                const alreadyExists = existingMarket.platforms.some(p => p.id === mapping.platforms.manifold.marketId && p.platform === 'Manifold');
                if (!alreadyExists) {
                    const manifoldMarket = await this.manifoldService.fetchMarket(mapping.platforms.manifold.marketId);
                    if (manifoldMarket) {
                        existingMarket.platforms.push(manifoldMarket);
                        existingMarket.totalVolume += manifoldMarket.volume;
                        existingMarket.bestYesOdds = existingMarket.platforms.reduce((best, current) => current.yesPrice > best.yesPrice ? current : best);
                        existingMarket.bestNoOdds = existingMarket.platforms.reduce((best, current) => current.noPrice > best.noPrice ? current : best);
                        this.logger.log(`Added specific Manifold market to ${mapping.title}: ${manifoldMarket.title} (${manifoldMarket.yesPrice}¢)`);
                    }
                    else {
                        this.logger.warn(`Failed to fetch specific Manifold market ${mapping.platforms.manifold.marketId} for ${mapping.title}`);
                    }
                }
                else {
                    this.logger.log(`Specific Manifold market already exists for ${mapping.title}`);
                }
            }
            const bitcoinCutoffs = [
                { id: 'bitcoin-100k-2025', targetPrice: 100000 },
                { id: 'bitcoin-125k-2025', targetPrice: 125000 },
                { id: 'bitcoin-150k-2025', targetPrice: 150000 },
                { id: 'bitcoin-175k-2025', targetPrice: 175000 },
                { id: 'bitcoin-200k-2025', targetPrice: 200000 },
            ];
            for (const cutoff of bitcoinCutoffs) {
                const bitcoinMarket = existingMarkets.find(m => m.id === cutoff.id);
                if (!bitcoinMarket)
                    continue;
                if (bitcoinMarket.platforms.some(p => p.platform === 'Manifold'))
                    continue;
                this.logger.log(`Processing Bitcoin market for dynamic matching: ${bitcoinMarket.title} (target: $${cutoff.targetPrice.toLocaleString()})`);
                const suitableManifoldMarket = bitcoinMarkets.find(m => {
                    const q = m.question;
                    return isYearEnd2025(q) &&
                        matchesTargetPrice(q, cutoff.targetPrice) &&
                        /above|over|higher|reach/.test(q.toLowerCase());
                });
                if (suitableManifoldMarket) {
                    this.logger.log(`Found suitable Manifold market: ${suitableManifoldMarket.question}`);
                    const manifoldPlatform = await this.manifoldService.fetchMarket(suitableManifoldMarket.id);
                    if (manifoldPlatform) {
                        this.logger.log(`Successfully fetched Manifold market: ${manifoldPlatform.title}`);
                        bitcoinMarket.platforms.push(manifoldPlatform);
                        bitcoinMarket.bestYesOdds = bitcoinMarket.platforms.reduce((best, current) => current.yesPrice > best.yesPrice ? current : best);
                        bitcoinMarket.bestNoOdds = bitcoinMarket.platforms.reduce((best, current) => current.noPrice > best.noPrice ? current : best);
                        bitcoinMarket.totalVolume = bitcoinMarket.platforms.reduce((sum, platform) => sum + platform.volume, 0);
                        this.logger.log(`Added Manifold market to Bitcoin comparison: ${manifoldPlatform.id}`);
                    }
                    else {
                        this.logger.warn(`Failed to fetch Manifold market: ${suitableManifoldMarket.id}`);
                    }
                }
                else {
                    this.logger.log(`No suitable Manifold market found for ${cutoff.id} ($${cutoff.targetPrice.toLocaleString()})`);
                }
            }
        }
        catch (error) {
            this.logger.error('Failed to find and add Manifold markets:', error.message);
        }
    }
    async findAndAddZephyrMarkets(existingMarkets) {
        try {
            this.logger.log('Searching for suitable Zephyr markets to match with existing ones...');
            const ceasefireMarkets = await this.zephyrService.findCeasefireMarkets();
            this.logger.log(`Found ${ceasefireMarkets.length} ceasefire-related markets on Zephyr`);
            if (ceasefireMarkets.length > 0) {
                this.logger.log('Ceasefire markets found:');
                ceasefireMarkets.forEach(m => {
                    this.logger.log(`- ${m.question} (ID: ${m.id}, YES: ${m.yesPrice}%, Volume: ${m.volume})`);
                });
            }
            const ceasefireMarket = existingMarkets.find(m => m.id === 'ukraine-ceasefire-2025');
            if (ceasefireMarket && ceasefireMarkets.length > 0) {
                this.logger.log(`Processing ceasefire market: ${ceasefireMarket.title}`);
                const zephyrMarket = ceasefireMarkets[0];
                const platformMarket = await this.zephyrService.fetchMarket('ukraine-russia-ceasefire-2025');
                if (platformMarket) {
                    const existingZephyr = ceasefireMarket.platforms.find(p => p.platform === 'Zephyr');
                    if (!existingZephyr) {
                        ceasefireMarket.platforms.push(platformMarket);
                        ceasefireMarket.bestYesOdds = ceasefireMarket.platforms.reduce((best, current) => current.yesPrice > best.yesPrice ? current : best);
                        ceasefireMarket.bestNoOdds = ceasefireMarket.platforms.reduce((best, current) => current.noPrice > best.noPrice ? current : best);
                        ceasefireMarket.totalVolume = ceasefireMarket.platforms.reduce((sum, platform) => sum + platform.volume, 0);
                        this.logger.log(`Added Zephyr market to ${ceasefireMarket.title}: YES ${platformMarket.yesPrice}%`);
                    }
                    else {
                        this.logger.log(`Zephyr market already exists for ${ceasefireMarket.title}`);
                    }
                }
            }
        }
        catch (error) {
            this.logger.error('Failed to find and add Zephyr markets:', error.message);
        }
    }
    async aggregateMarket(mapping) {
        try {
            this.logger.log(`Fetching Kalshi market in series ${mapping.platforms.kalshi.seriesTicker} for price $${mapping.platforms.kalshi.targetPrice}`);
            const kalshiMarket = await this.kalshiService.findMarketByPriceThreshold(mapping.platforms.kalshi.seriesTicker, mapping.platforms.kalshi.targetPrice);
            this.logger.log(`Fetching Polymarket event ${mapping.platforms.polymarket.eventSlug} for price $${mapping.platforms.polymarket.targetPrice}`);
            const polymarketMarket = await this.polymarketService.findMarketByPriceThreshold(mapping.platforms.polymarket.eventSlug, mapping.platforms.polymarket.targetPrice);
            let zephyrMarket = null;
            if (mapping.platforms.zephyr) {
                this.logger.log(`Fetching Zephyr market ${mapping.platforms.zephyr.marketId}`);
                zephyrMarket = await this.zephyrService.fetchMarket(mapping.platforms.zephyr.marketId);
            }
            const platforms = [];
            if (kalshiMarket) {
                platforms.push(kalshiMarket);
                this.logger.log(`Kalshi market loaded: ${kalshiMarket.title} - Yes: ${kalshiMarket.yesPrice}¢, No: ${kalshiMarket.noPrice}¢, Volume: ${kalshiMarket.volume}`);
            }
            if (polymarketMarket) {
                platforms.push(polymarketMarket);
                this.logger.log(`Polymarket market loaded: ${polymarketMarket.title} - Yes: ${polymarketMarket.yesPrice}¢, No: ${polymarketMarket.noPrice}¢, Volume: ${polymarketMarket.volume}`);
            }
            if (zephyrMarket) {
                platforms.push(zephyrMarket);
                this.logger.log(`Zephyr market loaded: ${zephyrMarket.title} - Yes: ${zephyrMarket.yesPrice}¢, No: ${zephyrMarket.noPrice}¢, Volume: ${zephyrMarket.volume}`);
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
        polymarket_service_1.PolymarketService,
        manifold_service_1.ManifoldService,
        zephyr_service_1.ZephyrService])
], MarketAggregationService);
//# sourceMappingURL=market-aggregation.service.js.map