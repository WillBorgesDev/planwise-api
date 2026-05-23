import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MonthlyBudget } from '../../../database/pgsql/entities/monthly-budget.entity';
import { IncomeSource } from '../../../database/pgsql/entities/income-source.entity';
import { ExpenseItem } from '../../../database/pgsql/entities/expense-item.entity';
import { GroupMember } from '../../../database/pgsql/entities/group-member.entity';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { CopyBudgetDto } from './dto/copy-budget.dto';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(MonthlyBudget)
    private readonly budgetRepository: Repository<MonthlyBudget>,
    @InjectRepository(IncomeSource)
    private readonly incomeRepository: Repository<IncomeSource>,
    @InjectRepository(ExpenseItem)
    private readonly expenseRepository: Repository<ExpenseItem>,
    @InjectRepository(GroupMember)
    private readonly memberRepository: Repository<GroupMember>,
  ) {}

  async create(groupId: string, userId: string, dto: CreateBudgetDto): Promise<MonthlyBudget> {
    await this.ensureMember(groupId, userId);
    const existing = await this.budgetRepository.findOne({
      where: { groupId, year: dto.year, month: dto.month },
    });
    if (existing) throw new ConflictException('Já existe um orçamento para este mês');

    const budget = this.budgetRepository.create({ groupId, ...dto });
    return this.budgetRepository.save(budget);
  }

  async copyFromPrevious(groupId: string, userId: string, dto: CopyBudgetDto): Promise<MonthlyBudget> {
    await this.ensureMember(groupId, userId);

    const source = await this.budgetRepository.findOne({
      where: { id: dto.sourceBudgetId, groupId },
      relations: ['incomeSources', 'expenseItems'],
    });
    if (!source) throw new NotFoundException('Orçamento de origem não encontrado');

    const existing = await this.budgetRepository.findOne({
      where: { groupId, year: dto.year, month: dto.month },
    });
    if (existing) throw new ConflictException('Já existe um orçamento para este mês');

    const newBudget = this.budgetRepository.create({ groupId, year: dto.year, month: dto.month });
    await this.budgetRepository.save(newBudget);

    if (source.incomeSources?.length) {
      const incomes = source.incomeSources.map((i) =>
        this.incomeRepository.create({
          budgetId: newBudget.id,
          name: i.name,
          amount: i.amount,
          type: i.type,
          contributorId: i.contributorId,
        }),
      );
      await this.incomeRepository.save(incomes);
    }

    if (source.expenseItems?.length) {
      const expenses = source.expenseItems.map((e) =>
        this.expenseRepository.create({
          budgetId: newBudget.id,
          name: e.name,
          amount: e.amount,
          categoryId: e.categoryId,
          dueDate: e.dueDate,
          notes: e.notes,
          isPaid: false,
        }),
      );
      await this.expenseRepository.save(expenses);
    }

    return this.findOneOrFail(newBudget.id, groupId, userId);
  }

  async findAll(groupId: string, userId: string): Promise<MonthlyBudget[]> {
    await this.ensureMember(groupId, userId);
    return this.budgetRepository.find({
      where: { groupId },
      order: { year: 'DESC', month: 'DESC' },
    });
  }

  async findOneOrFail(budgetId: string, groupId: string, userId: string): Promise<MonthlyBudget> {
    await this.ensureMember(groupId, userId);
    const budget = await this.budgetRepository.findOne({
      where: { id: budgetId, groupId },
      relations: ['incomeSources', 'incomeSources.contributor', 'expenseItems', 'expenseItems.category'],
    });
    if (!budget) throw new NotFoundException('Orçamento não encontrado');
    return budget;
  }

  async getSummary(budgetId: string, groupId: string, userId: string) {
    const budget = await this.findOneOrFail(budgetId, groupId, userId);

    const totalIncome = budget.incomeSources.reduce((sum, i) => sum + Number(i.amount), 0);
    const totalExpenses = budget.expenseItems.reduce((sum, e) => sum + Number(e.amount), 0);
    const totalPaid = budget.expenseItems
      .filter((e) => e.isPaid)
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const totalPending = totalExpenses - totalPaid;
    const balance = totalIncome - totalExpenses;

    const byCategory = budget.expenseItems.reduce(
      (acc, item) => {
        const key = item.category?.name ?? 'Sem categoria';
        acc[key] = (acc[key] ?? 0) + Number(item.amount);
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      period: { year: budget.year, month: budget.month },
      totalIncome: +totalIncome.toFixed(2),
      totalExpenses: +totalExpenses.toFixed(2),
      totalPaid: +totalPaid.toFixed(2),
      totalPending: +totalPending.toFixed(2),
      balance: +balance.toFixed(2),
      expensesByCategory: Object.entries(byCategory)
        .map(([category, amount]) => ({ category, amount: +amount.toFixed(2) }))
        .sort((a, b) => b.amount - a.amount),
      allocationSuggestion:
        balance > 0
          ? {
              emergency: +(balance * 0.5).toFixed(2),
              investment: +(balance * 0.3).toFixed(2),
              leisure: +(balance * 0.2).toFixed(2),
            }
          : null,
    };
  }

  async remove(budgetId: string, groupId: string, userId: string): Promise<void> {
    await this.findOneOrFail(budgetId, groupId, userId);
    await this.budgetRepository.delete(budgetId);
  }

  async ensureMember(groupId: string, userId: string): Promise<void> {
    const member = await this.memberRepository.findOne({ where: { groupId, userId } });
    if (!member) throw new ForbiddenException('Você não é membro deste grupo');
  }
}
