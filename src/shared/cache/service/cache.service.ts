import { Injectable } from '@nestjs/common';
import { RedisService } from '@songkeys/nestjs-redis';

import Redis from 'ioredis';

import { CachePrefixesType } from '../constants/prefixes-caches';

@Injectable()
export class CacheService {
  private readonly cacheManager: Redis;

  constructor(private readonly redisService: RedisService) {
    this.cacheManager = this.redisService.getClient();
  }

  public async get(prefix: CachePrefixesType, keyName: string | number) {
    const key = this.generateCacheKey(prefix, keyName);
    const value = await this.cacheManager.get(key);

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  public async set(
    prefix: CachePrefixesType,
    keyName: string | number,
    data: any,
    ttl: number = 365 * 86400, // Days to Seconds
  ): Promise<void> {
    const key = this.generateCacheKey(prefix, keyName);
    const value = typeof data === 'object' ? JSON.stringify(data) : data;
    this.cacheManager.set(key, value, 'EX', ttl);
  }

  public async delete(
    prefix: CachePrefixesType,
    keyName: string | number,
  ): Promise<void> {
    const key = this.generateCacheKey(prefix, keyName);
    this.cacheManager.del(key);
  }

  public async listAll() {
    const keys = await this.cacheManager.keys('*');

    const allData: { [key: string]: any } = {};

    for (const key of keys) {
      allData[key] = await this.cacheManager.get(key);
    }

    return allData;
  }

  private generateCacheKey(
    prefix: CachePrefixesType,
    keyName: string | number,
  ): string {
    return prefix
      .replace('_REPLACE_', keyName.toString())
      ?.concat(`-${process.env.NODE_ENV}`);
  }
}
