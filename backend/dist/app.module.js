"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const market_aggregation_service_1 = require("./markets/market-aggregation.service");
const markets_controller_1 = require("./markets/markets.controller");
const markets_service_1 = require("./markets/markets.service");
const kalshi_service_1 = require("./platforms/kalshi.service");
const manifold_service_1 = require("./platforms/manifold.service");
const zephyr_service_1 = require("./platforms/zephyr.service");
const polymarket_service_1 = require("./platforms/polymarket.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot(),
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            axios_1.HttpModule,
        ],
        controllers: [markets_controller_1.MarketsController],
        providers: [
            markets_service_1.MarketsService,
            kalshi_service_1.KalshiService,
            polymarket_service_1.PolymarketService,
            manifold_service_1.ManifoldService,
            zephyr_service_1.ZephyrService,
            market_aggregation_service_1.MarketAggregationService,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map