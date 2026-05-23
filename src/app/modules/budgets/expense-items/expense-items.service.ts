import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ExpenseItem } from '../../../../database/pgsql/entities/expense-item.entity';
import { BudgetsService } from '../budgets.service';
import { CreateExpenseItemDto } from './dto/create-expense-item.dto';
import { UpdateExpenseItemDto } from './dto/update-expense-item.dto';

@Injectable()
export class ExpenseItemsService {
  constructor(
    @InjectRepository(ExpenseItem)
    private readonly expenseRepository: Repository<ExpenseItem>,
    private readonly budgetsService: BudgetsService,
  ) {}

  async create(budgetId: string, groupId: string, userId: string, dto: CreateExpenseItemDto): Promise<ExpenseItem> {
    await this.budgetsService.ensureMember(groupId, userId);
    const item = this.expenseRepository.create({
      budgetId,
      ...dto,
      categoryId: dto.categoryId ?? null,
      dueDate: dto.dueDate ?? null,
      notes: dto.notes ?? null,
    });
    return this.expenseRepository.save(item);
  }

  async update(id: string, budgetId: string, groupId: string, userId: string, dto: UpdateExpenseItemDto): Promise<ExpenseItem> {
    await this.budgetsService.ensureMember(groupId, userId);
    const item = await this.findItem(id, budgetId);
    Object.assign(item, dto);
    return this.expenseRepository.save(item);
  }

  async togglePaid(id: string, budgetId: string, groupId: string, userId: string): Promise<ExpenseItem> {
    await this.budgetsService.ensureMember(groupId, userId);
    const item = await this.findItem(id, budgetId);
    item.isPaid = !item.isPaid;
    item.paidAt = item.isPaid ? new Date() : null;
    return this.expenseRepository.save(item);
  }

  async remove(id: string, budgetId: string, groupId: string, userId: string): Promise<void> {
    await this.budgetsService.ensureMember(groupId, userId);
    await this.findItem(id, budgetId);
    await this.expenseRepository.delete(id);
  }

  private async findItem(id: string, budgetId: string): Promise<ExpenseItem> {
    const item = await this.expenseRepository.findOne({
      where: { id, budgetId },
      relations: ['category'],
    });
    if (!item) throw new NotFoundException('Despesa não encontrada');
    return item;
  }
}
