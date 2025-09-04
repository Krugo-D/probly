import { Controller, Get, Logger } from '@nestjs/common';

@Controller('markets')
export class MarketsController {
  private readonly logger = new Logger(MarketsController.name);

  constructor() {}

  @Get()
  async rootEndpoint() {
    this.logger.log('🏠 GET / - Root endpoint');
    
    return {
      success: true,
      message: 'Probly Backend API is running',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('test')
  async testEndpoint() {
    this.logger.log('🧪 GET /markets/test - Basic test endpoint');
    
    return {
      success: true,
      message: 'Basic test endpoint working',
      timestamp: new Date().toISOString(),
    };
  }
}
