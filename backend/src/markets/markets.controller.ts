import { Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { Market } from './market-aggregation.service';
import { MarketsService } from './markets.service';

@Controller('markets')
export class MarketsController {
  constructor(private readonly marketsService: MarketsService) {}

  @Get()
  async getMarkets(): Promise<{ markets: Market[]; lastUpdate: Date | null }> {
    const markets = await this.marketsService.getMarkets();
    const lastUpdate = this.marketsService.getLastUpdate();
    
    return {
      markets,
      lastUpdate,
    };
  }

  @Get('status')
  async getStatus(): Promise<{ 
    totalMarkets: number; 
    lastUpdate: Date | null; 
    hasData: boolean;
    message: string;
  }> {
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

  @Get(':id')
  async getMarket(@Param('id') id: string): Promise<Market> {
    const market = await this.marketsService.getMarket(id);
    
    if (!market) {
      throw new NotFoundException(`Market with ID ${id} not found`);
    }
    
    return market;
  }

  @Post('update')
  async updateMarkets(): Promise<{ message: string; timestamp: Date }> {
    await this.marketsService.updateMarkets();
    
    return {
      message: 'Markets updated successfully',
      timestamp: new Date(),
    };
  }
}
