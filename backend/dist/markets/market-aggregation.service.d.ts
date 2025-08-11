import { KalshiService, PlatformMarket } from '../platforms/kalshi.service';
import { PolymarketService } from '../platforms/polymarket.service';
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
    };
}
export declare class MarketAggregationService {
    private readonly kalshiService;
    private readonly polymarketService;
    private readonly logger;
    private cachedMarkets;
    private lastUpdate;
    constructor(kalshiService: KalshiService, polymarketService: PolymarketService);
    private readonly marketMappings;
    updateMarkets(): Promise<void>;
    private aggregateMarket;
    getMarkets(): Market[];
    getMarket(id: string): Market | undefined;
    getLastUpdate(): Date | null;
}
