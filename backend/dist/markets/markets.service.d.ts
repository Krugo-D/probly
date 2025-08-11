import { Market, MarketAggregationService } from './market-aggregation.service';
export declare class MarketsService {
    private readonly marketAggregationService;
    private readonly logger;
    constructor(marketAggregationService: MarketAggregationService);
    handleCron(): Promise<void>;
    updateMarkets(): Promise<void>;
    getMarkets(): Promise<Market[]>;
    getMarket(id: string): Promise<Market | undefined>;
    getLastUpdate(): Date | null;
}
