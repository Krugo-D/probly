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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketsController = void 0;
const common_1 = require("@nestjs/common");
const markets_service_1 = require("./markets.service");
let MarketsController = class MarketsController {
    constructor(marketsService) {
        this.marketsService = marketsService;
    }
    async getMarkets() {
        const markets = await this.marketsService.getMarkets();
        const lastUpdate = this.marketsService.getLastUpdate();
        return {
            markets,
            lastUpdate,
        };
    }
    async getStatus() {
        const markets = await this.marketsService.getMarkets();
        const lastUpdate = this.marketsService.getLastUpdate();
        return {
            totalMarkets: markets.length,
            lastUpdate,
            hasData: markets.length > 0,
            message: markets.length > 0
                ? `${markets.length} markets available`
                : 'No markets loaded yet. Use POST /markets/update to fetch data.',
        };
    }
    async getMarket(id) {
        const market = await this.marketsService.getMarket(id);
        if (!market) {
            throw new common_1.NotFoundException(`Market with ID ${id} not found`);
        }
        return market;
    }
    async updateMarkets() {
        await this.marketsService.updateMarkets();
        return {
            message: 'Markets updated successfully',
            timestamp: new Date(),
        };
    }
};
exports.MarketsController = MarketsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MarketsController.prototype, "getMarkets", null);
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MarketsController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketsController.prototype, "getMarket", null);
__decorate([
    (0, common_1.Post)('update'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MarketsController.prototype, "updateMarkets", null);
exports.MarketsController = MarketsController = __decorate([
    (0, common_1.Controller)('markets'),
    __metadata("design:paramtypes", [markets_service_1.MarketsService])
], MarketsController);
//# sourceMappingURL=markets.controller.js.map