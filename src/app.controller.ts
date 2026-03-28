import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getInfo() {
    return {
      message: 'Task API is running',
    };
  }

  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }
}
