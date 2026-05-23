import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

import { extractRequest } from '../../shared/helpers/request.helper';
import { extractJwt } from '../../shared/helpers/jwt.helper';
import { CacheService } from '../../shared/cache/service/cache.service';
import { CachePrefixesType } from '../../shared/cache/constants/prefixes-caches';

interface RateLimitAttempt {
  count: number;
  lastAttempt: number;
}

export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(CacheService) private readonly cacheService: CacheService,
    @Inject(JwtService) private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const [request] = extractRequest(context);
    if (!request) return true;

    const clientIp = this.getClientIp(request);
    await this.checkRateLimit(clientIp);

    const token = extractJwt(request.headers as { [key: string]: string });
    if (!token) {
      await this.recordFailedAttempt(clientIp);
      throw new UnauthorizedException('Token ausente ou inválido');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });
      request['user'] = payload;
      await this.clearFailedAttempts(clientIp);
      return true;
    } catch {
      await this.recordFailedAttempt(clientIp);
      this.logger.warn(`Token inválido da IP: ${clientIp}`);
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }

  private getClientIp(request: any): string {
    return (
      request.headers['x-forwarded-for'] ||
      request.headers['x-real-ip'] ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      'unknown'
    );
  }

  private async checkRateLimit(clientIp: string): Promise<void> {
    const attempts = (await this.cacheService.get(
      CachePrefixesType.RATE_LIMIT,
      clientIp,
    )) as RateLimitAttempt | null;

    const now = Date.now();
    const windowMs = 15 * 60 * 1000;

    if (attempts && attempts.count >= 10 && now - attempts.lastAttempt < windowMs) {
      throw new ForbiddenException('Muitas tentativas. Tente novamente em 15 minutos.');
    }
  }

  private async recordFailedAttempt(clientIp: string): Promise<void> {
    const existing = (await this.cacheService.get(
      CachePrefixesType.RATE_LIMIT,
      clientIp,
    )) as RateLimitAttempt | null;

    const attempts: RateLimitAttempt = existing ?? { count: 0, lastAttempt: 0 };
    attempts.count += 1;
    attempts.lastAttempt = Date.now();
    await this.cacheService.set(CachePrefixesType.RATE_LIMIT, clientIp, attempts, 15 * 60);
  }

  private async clearFailedAttempts(clientIp: string): Promise<void> {
    await this.cacheService.delete(CachePrefixesType.RATE_LIMIT, clientIp);
  }
}
