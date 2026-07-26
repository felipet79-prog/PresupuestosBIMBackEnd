import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller()
export class AppController {
  constructor(@Inject('BUDGET_SERVICE') private readonly budgetService: ClientProxy) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'api-gateway' };
  }

  @Get('health/budget')
  budgetHealth() {
    return firstValueFrom(this.budgetService.send({ cmd: 'budget.health' }, {}));
  }
}
