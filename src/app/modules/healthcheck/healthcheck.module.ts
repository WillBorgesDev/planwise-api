import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';

import { HealthcheckController } from './controllers/healthcheck.controller';

@Module({
  imports: [TerminusModule, HttpModule],
  controllers: [HealthcheckController],
  providers: [],
})
export class HealthcheckModule {}
