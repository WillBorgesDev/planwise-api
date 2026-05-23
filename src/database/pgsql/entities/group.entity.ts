import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { GroupMember } from './group-member.entity';
import { GroupInvite } from './group-invite.entity';
import { MonthlyBudget } from './monthly-budget.entity';
import { Category } from './category.entity';
import { FinancialGoal } from './financial-goal.entity';

@Entity('groups')
export class Group extends BaseEntity {
  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @OneToMany(() => GroupMember, (member) => member.group, { cascade: true })
  members: GroupMember[];

  @OneToMany(() => GroupInvite, (invite) => invite.group, { cascade: true })
  invites: GroupInvite[];

  @OneToMany(() => MonthlyBudget, (budget) => budget.group)
  budgets: MonthlyBudget[];

  @OneToMany(() => Category, (category) => category.group, { cascade: true })
  categories: Category[];

  @OneToMany(() => FinancialGoal, (goal) => goal.group)
  goals: FinancialGoal[];
}
