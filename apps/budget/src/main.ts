import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { BudgetModule } from './budget.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice(BudgetModule, {
    transport: Transport.TCP,
    options: {
      host: process.env.BUDGET_SERVICE_HOST ?? '0.0.0.0',
      port: Number(process.env.BUDGET_SERVICE_PORT ?? 8877),
    },
  });
  await app.listen();
}

void bootstrap();
