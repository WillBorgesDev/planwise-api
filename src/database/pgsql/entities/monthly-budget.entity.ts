import { Column, Entity, JoinColumn, ManyToOne, OneToMany, Unique } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { IncomeSource } from './income-source.entity';
import { ExpenseItem } from './expense-item.entity';

@Entity('monthly_budgets')
@Unique(['groupId', 'year', 'month'])
export class MonthlyBudget extends BaseEntity {
  @Column({ name: 'group_id', type: 'uuid' })
  groupId: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'int' })
  month: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @ManyToOne(() => Group, (group) => group.budgets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group: Group;

  @OneToMany(() => IncomeSource, (income) => income.budget, { cascade: true })
  incomeSources: IncomeSource[];

  @OneToMany(() => ExpenseItem, (item) => item.budget, { cascade: true })
  expenseItems: ExpenseItem[];
}
