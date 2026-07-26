import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

@Controller()
export class BudgetController {
  @MessagePattern({ cmd: 'budget.health' })
  health() {
    return { status: 'ok', service: 'budget-service' };
  }
}
