import { HttpService } from '@nestjs/axios';
import { PlatformMarket } from './kalshi.service';
export declare class PolymarketService {
    private readonly httpService;
    private readonly logger;
    private readonly baseUrl;
    constructor(httpService: HttpService);
    findMarketByPriceThreshold(eventSlug: string, targetPriceUsd: number): Promise<PlatformMarket | null>;
}
