import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { MonthlyBudget } from './monthly-budget.entity';
import { Category } from './category.entity';

@Entity('expense_items')
export class ExpenseItem extends BaseEntity {
  @Column({ name: 'budget_id', type: 'uuid' })
  budgetId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId: string | null;

  @Column({ name: 'is_paid', type: 'boolean', default: false })
  isPaid: boolean;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate: string | null;

  @Column({ name: 'paid_at', type: 'timestamp', nullable: true })
  paidAt: Date | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @ManyToOne(() => MonthlyBudget, (budget) => budget.expenseItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'budget_id' })
  budget: MonthlyBudget;

  @ManyToOne(() => Category, (category) => category.expenseItems, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: Category | null;
}
