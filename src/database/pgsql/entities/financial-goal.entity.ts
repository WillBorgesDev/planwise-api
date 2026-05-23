import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Group } from './group.entity';

@Entity('financial_goals')
export class FinancialGoal extends BaseEntity {
  @Column({ name: 'group_id', type: 'uuid' })
  groupId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'target_amount', type: 'decimal', precision: 12, scale: 2 })
  targetAmount: number;

  @Column({ name: 'current_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  currentAmount: number;

  @Column({ name: 'deadline', type: 'date', nullable: true })
  deadline: string | null;

  @Column({ name: 'is_achieved', type: 'boolean', default: false })
  isAchieved: boolean;

  @ManyToOne(() => Group, (group) => group.goals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group: Group;
}
