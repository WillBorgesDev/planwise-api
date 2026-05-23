import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { IncomeSource } from '../../../../database/pgsql/entities/income-source.entity';
import { BudgetsService } from '../budgets.service';
import { CreateIncomeSourceDto } from './dto/create-income-source.dto';
import { UpdateIncomeSourceDto } from './dto/update-income-source.dto';

@Injectable()
export class IncomeSourcesService {
  constructor(
    @InjectRepository(IncomeSource)
    private readonly incomeRepository: Repository<IncomeSource>,
    private readonly budgetsService: BudgetsService,
  ) {}

  async create(budgetId: string, groupId: string, userId: string, dto: CreateIncomeSourceDto): Promise<IncomeSource> {
    await this.budgetsService.ensureMember(groupId, userId);
    const income = this.incomeRepository.create({ budgetId, ...dto, contributorId: dto.contributorId ?? null });
    return this.incomeRepository.save(income);
  }

  async update(id: string, budgetId: string, groupId: string, userId: string, dto: UpdateIncomeSourceDto): Promise<IncomeSource> {
    await this.budgetsService.ensureMember(groupId, userId);
    const income = await this.incomeRepository.findOne({ where: { id, budgetId } });
    if (!income) throw new NotFoundException('Receita não encontrada');
    Object.assign(income, dto);
    return this.incomeRepository.save(income);
  }

  async remove(id: string, budgetId: string, groupId: string, userId: string): Promise<void> {
    await this.budgetsService.ensureMember(groupId, userId);
    const income = await this.incomeRepository.findOne({ where: { id, budgetId } });
    if (!income) throw new NotFoundException('Receita não encontrada');
    await this.incomeRepository.delete(id);
  }
}
