import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Transport, RedisOptions } from '@nestjs/microservices';
import {
  HealthCheckService,
  HttpHealthIndicator,
  HealthCheck,
  TypeOrmHealthIndicator,
  MicroserviceHealthIndicator,
} from '@nestjs/terminus';
import { Public } from 'src/shared/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthcheckController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
    private db: TypeOrmHealthIndicator,
    private microservice: MicroserviceHealthIndicator,
  ) {}

  @Get('/api')
  @Public()
  public async checkApi() {
    return {
      message: `Planwise API running in ${process.env.NODE_ENV} mode`,
    };
  }

  @Get()
  @HealthCheck()
  @Public()
  public check() {
    return this.health.check([
      async () =>
        this.http.pingCheck('api', `${process.env.API_HOST}/health/api`),
      async () => this.db.pingCheck('database'),
      async () =>
        this.microservice.pingCheck<RedisOptions>('redis', {
          transport: Transport.REDIS,
          options: {
            host: process.env.REDIS_HOST,
            port: Number(process.env.REDIS_PORT),
          },
        }),
    ]);
  }
}
