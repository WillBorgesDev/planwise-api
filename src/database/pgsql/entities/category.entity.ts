import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Group } from './group.entity';
import { ExpenseItem } from './expense-item.entity';

export enum CategoryType {
  FIXED = 'fixed',
  VARIABLE = 'variable',
  INVESTMENT = 'investment',
}

@Entity('categories')
export class Category extends BaseEntity {
  @Column({ name: 'group_id', type: 'uuid' })
  groupId: string;

  @Column({ type: 'varchar', length: 80 })
  name: string;

  @Column({ type: 'varchar', length: 20, default: '#6366f1' })
  color: string;

  @Column({ type: 'enum', enum: CategoryType, default: CategoryType.VARIABLE })
  type: CategoryType;

  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault: boolean;

  @ManyToOne(() => Group, (group) => group.categories, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group: Group;

  @OneToMany(() => ExpenseItem, (item) => item.category)
  expenseItems: ExpenseItem[];
}
