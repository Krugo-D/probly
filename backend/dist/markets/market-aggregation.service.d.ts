import { KalshiService, PlatformMarket } from '../platforms/kalshi.service';
import { ManifoldService } from '../platforms/manifold.service';
import { PolymarketService } from '../platforms/polymarket.service';
import { ZephyrService } from '../platforms/zephyr.service';
export interface Market {
    id: string;
    title: string;
    description: string;
    platforms: PlatformMarket[];
    bestYesOdds: PlatformMarket;
    bestNoOdds: PlatformMarket;
    totalVolume: number;
}
export interface ManualMarketMapping {
    id: string;
    title: string;
    description: string;
    platforms: {
        kalshi: {
            seriesTicker: string;
            targetPrice: number;
        };
        polymarket: {
            eventSlug: string;
            targetPrice: number;
        };
        manifold?: {
            marketId: string;
            targetPrice?: number;
        };
        zephyr?: {
            marketId: string;
            targetPrice?: number;
        };
    };
}
export declare class MarketAggregationService {
    private readonly kalshiService;
    private readonly polymarketService;
    private readonly manifoldService;
    private readonly zephyrService;
    private readonly logger;
    private cachedMarkets;
    private lastUpdate;
    constructor(kalshiService: KalshiService, polymarketService: PolymarketService, manifoldService: ManifoldService, zephyrService: ZephyrService);
    private readonly marketMappings;
    updateMarkets(): Promise<void>;
    private findAndAddManifoldMarkets;
    private findAndAddZephyrMarkets;
    private aggregateMarket;
    getMarkets(): Market[];
    getMarket(id: string): Market | undefined;
    getLastUpdate(): Date | null;
}
