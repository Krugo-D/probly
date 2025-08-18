import { HttpService } from '@nestjs/axios';
export interface PlatformMarket {
    id: string;
    title: string;
    yesPrice: number;
    noPrice: number;
    volume: number;
    platform: string;
    url: string;
    lastUpdated: Date;
    isResolved?: boolean;
    resolvedOutcome?: 'yes' | 'no';
}
export interface KalshiMarketResponse {
    market: {
        ticker: string;
        title: string;
        yes_price: number;
        volume: number;
        status: string;
    };
}
export interface KalshiSeriesResponse {
    markets: Array<{
        ticker: string;
        title: string;
        subtitle: string;
        last_price: number;
        volume: number;
        status: string;
        floor_strike: number;
    }>;
}
export declare class KalshiService {
    private readonly httpService;
    private readonly logger;
    private readonly baseUrl;
    constructor(httpService: HttpService);
    fetchMarket(marketId: string): Promise<PlatformMarket | null>;
    fetchMarkets(marketIds: string[]): Promise<PlatformMarket[]>;
    private slugify;
    findMarketByPriceThreshold(seriesTicker: string, targetPrice: number): Promise<PlatformMarket | null>;
}
