import { Market } from './market-aggregation.service';
import { MarketsService } from './markets.service';
export declare class MarketsController {
    private readonly marketsService;
    constructor(marketsService: MarketsService);
    getMarkets(): Promise<{
        markets: Market[];
        lastUpdate: Date | null;
    }>;
    getStatus(): Promise<{
        totalMarkets: number;
        lastUpdate: Date | null;
        hasData: boolean;
        message: string;
    }>;
    getMarket(id: string): Promise<Market>;
    updateMarkets(): Promise<{
        message: string;
        timestamp: Date;
    }>;
}
