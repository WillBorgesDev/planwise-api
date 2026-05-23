import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Version } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser, CurrentUserPayload } from '../../../shared/decorators/current-user.decorator';
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { CopyBudgetDto } from './dto/copy-budget.dto';

@ApiTags('Budgets')
@ApiBearerAuth('JWT')
@Controller('groups/:groupId/budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Criar orçamento mensal para o grupo' })
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() dto: CreateBudgetDto,
  ) {
    return this.budgetsService.create(groupId, user.sub, dto);
  }

  @Post('copy')
  @Version('1')
  @ApiOperation({ summary: 'Copiar orçamento de um mês anterior' })
  copy(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() dto: CopyBudgetDto,
  ) {
    return this.budgetsService.copyFromPrevious(groupId, user.sub, dto);
  }

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Listar orçamentos do grupo' })
  findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
  ) {
    return this.budgetsService.findAll(groupId, user.sub);
  }

  @Get(':budgetId')
  @Version('1')
  @ApiOperation({ summary: 'Detalhe do orçamento (com receitas e despesas)' })
  findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
  ) {
    return this.budgetsService.findOneOrFail(budgetId, groupId, user.sub);
  }

  @Get(':budgetId/summary')
  @Version('1')
  @ApiOperation({ summary: 'Resumo financeiro do mês (totais, sobra, por categoria, sugestão 50/30/20)' })
  getSummary(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
  ) {
    return this.budgetsService.getSummary(budgetId, groupId, user.sub);
  }

  @Delete(':budgetId')
  @Version('1')
  @ApiOperation({ summary: 'Excluir orçamento' })
  remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
  ) {
    return this.budgetsService.remove(budgetId, groupId, user.sub);
  }
}
