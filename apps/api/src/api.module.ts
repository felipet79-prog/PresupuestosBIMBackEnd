import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AuthHttpController } from './auth.controller';
import { JwtAuthGuard } from './jwt-auth.guard';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    ClientsModule.register([
      {
        name: 'BUDGET_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.BUDGET_SERVICE_HOST ?? 'localhost',
          port: Number(process.env.BUDGET_SERVICE_PORT ?? 8877),
        },
      },
      { name: 'AUTH_SERVICE', transport: Transport.TCP, options: { host: process.env.AUTH_SERVICE_HOST ?? 'localhost', port: Number(process.env.AUTH_SERVICE_PORT ?? 8878) } },
    ]),
    JwtModule.register({}),
  ],
  controllers: [AppController, AuthHttpController], providers: [JwtAuthGuard],
})
export class ApiModule {}
