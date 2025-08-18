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
var PolymarketService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolymarketService = void 0;
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
let PolymarketService = PolymarketService_1 = class PolymarketService {
    constructor(httpService) {
        this.httpService = httpService;
        this.logger = new common_1.Logger(PolymarketService_1.name);
        this.baseUrl = 'https://gamma-api.polymarket.com';
    }
    async findMarketByPriceThreshold(eventSlug, targetPriceUsd) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.baseUrl}/events`, {
                params: { slug: eventSlug },
            }));
            const events = response.data;
            if (!events || events.length === 0) {
                this.logger.warn(`Polymarket event not found for slug ${eventSlug}`);
                return null;
            }
            const event = events[0];
            const formatted = `$${targetPriceUsd.toLocaleString('en-US')}`;
            const candidates = event.markets.filter(m => m.question.includes(formatted));
            if (candidates.length === 0) {
                this.logger.warn(`No markets matching threshold ${formatted} under event ${eventSlug}`);
                return null;
            }
            const chosen = candidates.find(m => m.active && !m.closed) ?? candidates[0];
            let yes = 0;
            let no = 0;
            try {
                const prices = JSON.parse(chosen.outcomePrices);
                yes = Math.round(parseFloat(prices[0]) * 100);
                no = Math.round(parseFloat(prices[1]) * 100);
            }
            catch (e) {
                this.logger.error(`Failed to parse Polymarket outcomePrices for ${chosen.slug}: ${chosen.outcomePrices}`);
                return null;
            }
            const volume = Number(chosen.volume ?? 0);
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
        }
        catch (error) {
            this.logger.error(`Failed to find Polymarket market for event ${eventSlug}:`, error.message);
            return null;
        }
    }
};
exports.PolymarketService = PolymarketService;
exports.PolymarketService = PolymarketService = PolymarketService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService])
], PolymarketService);
//# sourceMappingURL=polymarket.service.js.map