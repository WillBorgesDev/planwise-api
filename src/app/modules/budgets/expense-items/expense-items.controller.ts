import { Body, Controller, Delete, Param, ParseUUIDPipe, Patch, Post, Version } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser, CurrentUserPayload } from '../../../../shared/decorators/current-user.decorator';
import { ExpenseItemsService } from './expense-items.service';
import { CreateExpenseItemDto } from './dto/create-expense-item.dto';
import { UpdateExpenseItemDto } from './dto/update-expense-item.dto';

@ApiTags('Expense Items')
@ApiBearerAuth('JWT')
@Controller('groups/:groupId/budgets/:budgetId/expenses')
export class ExpenseItemsController {
  constructor(private readonly expenseItemsService: ExpenseItemsService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Adicionar despesa ao orçamento' })
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
    @Body() dto: CreateExpenseItemDto,
  ) {
    return this.expenseItemsService.create(budgetId, groupId, user.sub, dto);
  }

  @Patch(':expenseId')
  @Version('1')
  @ApiOperation({ summary: 'Atualizar despesa' })
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
    @Param('expenseId', ParseUUIDPipe) expenseId: string,
    @Body() dto: UpdateExpenseItemDto,
  ) {
    return this.expenseItemsService.update(expenseId, budgetId, groupId, user.sub, dto);
  }

  @Patch(':expenseId/toggle-paid')
  @Version('1')
  @ApiOperation({ summary: 'Alternar status pago/pendente da despesa' })
  togglePaid(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
    @Param('expenseId', ParseUUIDPipe) expenseId: string,
  ) {
    return this.expenseItemsService.togglePaid(expenseId, budgetId, groupId, user.sub);
  }

  @Delete(':expenseId')
  @Version('1')
  @ApiOperation({ summary: 'Remover despesa' })
  remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
    @Param('expenseId', ParseUUIDPipe) expenseId: string,
  ) {
    return this.expenseItemsService.remove(expenseId, budgetId, groupId, user.sub);
  }
}
