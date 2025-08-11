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
var MarketsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketsService = void 0;
const common_1 = require("@nestjs/common");
const market_aggregation_service_1 = require("./market-aggregation.service");
let MarketsService = MarketsService_1 = class MarketsService {
    constructor(marketAggregationService) {
        this.marketAggregationService = marketAggregationService;
        this.logger = new common_1.Logger(MarketsService_1.name);
    }
    async handleCron() {
        await this.updateMarkets();
    }
    async updateMarkets() {
        this.logger.log('Manual market update triggered');
        await this.marketAggregationService.updateMarkets();
    }
    async getMarkets() {
        return this.marketAggregationService.getMarkets();
    }
    async getMarket(id) {
        return this.marketAggregationService.getMarket(id);
    }
    getLastUpdate() {
        return this.marketAggregationService.getLastUpdate();
    }
};
exports.MarketsService = MarketsService;
exports.MarketsService = MarketsService = MarketsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [market_aggregation_service_1.MarketAggregationService])
], MarketsService);
//# sourceMappingURL=markets.service.js.map