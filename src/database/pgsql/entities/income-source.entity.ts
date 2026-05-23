import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { MonthlyBudget } from './monthly-budget.entity';
import { User } from './user.entity';

export enum IncomeType {
  FIXED = 'fixed',
  VARIABLE = 'variable',
}

@Entity('income_sources')
export class IncomeSource extends BaseEntity {
  @Column({ name: 'budget_id', type: 'uuid' })
  budgetId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ type: 'enum', enum: IncomeType, default: IncomeType.FIXED })
  type: IncomeType;

  @Column({ name: 'contributor_id', type: 'uuid', nullable: true })
  contributorId: string | null;

  @ManyToOne(() => MonthlyBudget, (budget) => budget.incomeSources, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'budget_id' })
  budget: MonthlyBudget;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'contributor_id' })
  contributor: User | null;
}
