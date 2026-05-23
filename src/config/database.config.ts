import {
  TypeOrmModuleAsyncOptions,
  TypeOrmModuleOptions,
} from '@nestjs/typeorm';

import { LoggerOptions, DataSource } from 'typeorm';
import {
  addTransactionalDataSource,
  getDataSourceByName,
} from 'typeorm-transactional';

export enum DatabaseType {
  POSTGRES = 'postgres',
  MONGODB = 'mongodb',
}

export const DB_CONFIG: TypeOrmModuleOptions = Object.freeze({
  type: DatabaseType.POSTGRES,

  entities: ['dist/**/*.entity{.ts,.js}'],

  migrationsTableName: 'migrations',
  migrations: ['dist/database/pgsql/migrations/*{.ts,.js}'],
  migrationsRun: false,

  seeds: [`dist/database/pgsql/seeds/${process.env.NODE_ENV}/*{.ts,.js}`],

  cli: {
    migrationsDir: 'src/database/pgsql/migrations',
  },

  extra: {
    options: '-c timezone=America/Sao_Paulo',
  },

  ssl: false,

  logging:
    process.env.NODE_ENV == 'local' ? true : (['error'] as LoggerOptions),

  synchronize: false,

  replication: {
    master: {
      host: process.env.DB_WRITE_HOST,
      port: +process.env.DB_PORT,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
    },
    slaves: [
      {
        host: process.env.DB_READ_HOST,
        port: +process.env.DB_PORT,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
      },
    ],
  },
});

export const DB_SETTINGS: TypeOrmModuleAsyncOptions = Object.freeze({
  useFactory() {
    return DB_CONFIG;
  },
  async dataSourceFactory(options) {
    if (!options) {
      throw new Error('Invalid options passed');
    }

    return (
      getDataSourceByName('default') ||
      addTransactionalDataSource(new DataSource(options))
    );
  },
});
