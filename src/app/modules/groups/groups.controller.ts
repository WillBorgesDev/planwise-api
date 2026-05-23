import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Version,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from '../../../shared/decorators/public.decorator';
import { CurrentUser, CurrentUserPayload } from '../../../shared/decorators/current-user.decorator';
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { InviteMemberDto } from './dto/invite-member.dto';

@ApiTags('Groups')
@ApiBearerAuth('JWT')
@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Criar novo grupo' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateGroupDto) {
    return this.groupsService.create(user.sub, dto);
  }

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Listar grupos do usuário autenticado' })
  findAll(@CurrentUser() user: CurrentUserPayload) {
    return this.groupsService.findAllByUser(user.sub);
  }

  @Get(':groupId')
  @Version('1')
  @ApiOperation({ summary: 'Detalhe de um grupo' })
  findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
  ) {
    return this.groupsService.findOneOrFail(groupId, user.sub);
  }

  @Patch(':groupId')
  @Version('1')
  @ApiOperation({ summary: 'Atualizar nome do grupo (somente owner)' })
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() dto: UpdateGroupDto,
  ) {
    return this.groupsService.update(groupId, user.sub, dto);
  }

  @Delete(':groupId')
  @Version('1')
  @ApiOperation({ summary: 'Excluir grupo (somente owner)' })
  remove(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
  ) {
    return this.groupsService.remove(groupId, user.sub);
  }

  @Post(':groupId/invites')
  @Version('1')
  @ApiOperation({ summary: 'Gerar link de convite para o grupo' })
  createInvite(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() dto: InviteMemberDto,
  ) {
    return this.groupsService.createInvite(groupId, user.sub, dto);
  }

  @Public()
  @Get('invites/:token')
  @Version('1')
  @ApiOperation({ summary: 'Consultar informações de um convite — rota pública, não requer token' })
  getInviteInfo(@Param('token') token: string) {
    return this.groupsService.getInviteInfo(token);
  }

  @Post('invites/:token/accept')
  @Version('1')
  @ApiOperation({ summary: 'Aceitar convite e entrar no grupo' })
  acceptInvite(
    @CurrentUser() user: CurrentUserPayload,
    @Param('token') token: string,
  ) {
    return this.groupsService.acceptInvite(token, user.sub);
  }

  @Delete(':groupId/members/:userId')
  @Version('1')
  @ApiOperation({ summary: 'Remover membro do grupo (somente owner)' })
  removeMember(
    @CurrentUser() user: CurrentUserPayload,
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('userId', ParseUUIDPipe) targetUserId: string,
  ) {
    return this.groupsService.removeMember(groupId, user.sub, targetUserId);
  }
}
