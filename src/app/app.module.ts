import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { ClsModule } from 'nestjs-cls';

import secrets, { secretsSchema } from '../config/secrets.config';
import { DB_SETTINGS } from '../config/database.config';
import { PINO_CONFIG } from '../config/pino-logger.config';

import { CacheModule } from '../shared/cache/cache.module';
import { AuthGuard } from '../core/guards/auth.guard';

import { HealthcheckModule } from './modules/healthcheck/healthcheck.module';
import { AuthModule } from './modules/auth/auth.module';
import { GroupsModule } from './modules/groups/groups.module';
import { BudgetsModule } from './modules/budgets/budgets.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [secrets],
      validationSchema: secretsSchema,
    }),
    LoggerModule.forRoot(PINO_CONFIG),
    TypeOrmModule.forRootAsync(DB_SETTINGS),
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
    }),
    CacheModule,
    HealthcheckModule,
    AuthModule,
    GroupsModule,
    BudgetsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
