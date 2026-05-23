import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MonthlyBudget } from '../../../database/pgsql/entities/monthly-budget.entity';
import { IncomeSource } from '../../../database/pgsql/entities/income-source.entity';
import { ExpenseItem } from '../../../database/pgsql/entities/expense-item.entity';
import { Category } from '../../../database/pgsql/entities/category.entity';
import { GroupMember } from '../../../database/pgsql/entities/group-member.entity';

import { BudgetsService } from './budgets.service';
import { BudgetsController } from './budgets.controller';
import { IncomeSourcesService } from './income-sources/income-sources.service';
import { IncomeSourcesController } from './income-sources/income-sources.controller';
import { ExpenseItemsService } from './expense-items/expense-items.service';
import { ExpenseItemsController } from './expense-items/expense-items.controller';
import { CategoriesService } from './categories/categories.service';
import { CategoriesController } from './categories/categories.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MonthlyBudget,
      IncomeSource,
      ExpenseItem,
      Category,
      GroupMember,
    ]),
  ],
  controllers: [
    BudgetsController,
    IncomeSourcesController,
    ExpenseItemsController,
    CategoriesController,
  ],
  providers: [
    BudgetsService,
    IncomeSourcesService,
    ExpenseItemsService,
    CategoriesService,
  ],
})
export class BudgetsModule {}
