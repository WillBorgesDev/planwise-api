import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Version } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser, CurrentUserPayload } from '../../../../shared/decorators/current-user.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@ApiTags('Categories')
@ApiBearerAuth('JWT')
@Controller('groups/:groupId/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Listar categorias do grupo' })
  findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
  ) {
    return this.categoriesService.findAll(groupId, user.sub);
  }

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Criar categoria para o grupo' })
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() dto: CreateCategoryDto,
  ) {
    return this.categoriesService.create(groupId, user.sub, dto);
  }

  @Patch(':categoryId')
  @Version('1')
  @ApiOperation({ summary: 'Atualizar categoria' })
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Body() dto: Partial<CreateCategoryDto>,
  ) {
    return this.categoriesService.update(categoryId, groupId, user.sub, dto);
  }

  @Delete(':categoryId')
  @Version('1')
  @ApiOperation({ summary: 'Remover categoria' })
  remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
  ) {
    return this.categoriesService.remove(categoryId, groupId, user.sub);
  }
}
