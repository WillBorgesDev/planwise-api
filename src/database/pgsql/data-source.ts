import { DataSource } from 'typeorm';
import { DB_CONFIG } from '../../config/database.config';

export default new DataSource(Object.assign({}, DB_CONFIG) as any);
