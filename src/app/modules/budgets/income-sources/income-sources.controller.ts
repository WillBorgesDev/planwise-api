import { Body, Controller, Delete, Param, ParseUUIDPipe, Patch, Post, Version } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser, CurrentUserPayload } from '../../../../shared/decorators/current-user.decorator';
import { IncomeSourcesService } from './income-sources.service';
import { CreateIncomeSourceDto } from './dto/create-income-source.dto';
import { UpdateIncomeSourceDto } from './dto/update-income-source.dto';

@ApiTags('Income Sources')
@ApiBearerAuth('JWT')
@Controller('groups/:groupId/budgets/:budgetId/incomes')
export class IncomeSourcesController {
  constructor(private readonly incomeSourcesService: IncomeSourcesService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Adicionar fonte de renda ao orçamento' })
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
    @Body() dto: CreateIncomeSourceDto,
  ) {
    return this.incomeSourcesService.create(budgetId, groupId, user.sub, dto);
  }

  @Patch(':incomeId')
  @Version('1')
  @ApiOperation({ summary: 'Atualizar fonte de renda' })
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
    @Param('incomeId', ParseUUIDPipe) incomeId: string,
    @Body() dto: UpdateIncomeSourceDto,
  ) {
    return this.incomeSourcesService.update(incomeId, budgetId, groupId, user.sub, dto);
  }

  @Delete(':incomeId')
  @Version('1')
  @ApiOperation({ summary: 'Remover fonte de renda' })
  remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('budgetId', ParseUUIDPipe) budgetId: string,
    @Param('incomeId', ParseUUIDPipe) incomeId: string,
  ) {
    return this.incomeSourcesService.remove(incomeId, budgetId, groupId, user.sub);
  }
}
