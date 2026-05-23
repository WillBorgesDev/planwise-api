import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';

import { Group } from '../../../database/pgsql/entities/group.entity';
import { GroupMember, GroupRole } from '../../../database/pgsql/entities/group-member.entity';
import { GroupInvite } from '../../../database/pgsql/entities/group-invite.entity';
import { User } from '../../../database/pgsql/entities/user.entity';
import { Category, CategoryType } from '../../../database/pgsql/entities/category.entity';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { InviteMemberDto } from './dto/invite-member.dto';

const DEFAULT_CATEGORIES = [
  { name: 'Moradia', color: '#6366f1', type: CategoryType.FIXED },
  { name: 'Alimentação', color: '#22c55e', type: CategoryType.VARIABLE },
  { name: 'Transporte', color: '#f59e0b', type: CategoryType.VARIABLE },
  { name: 'Saúde', color: '#ef4444', type: CategoryType.VARIABLE },
  { name: 'Educação', color: '#3b82f6', type: CategoryType.FIXED },
  { name: 'Lazer', color: '#a855f7', type: CategoryType.VARIABLE },
  { name: 'Cartão de crédito', color: '#ec4899', type: CategoryType.VARIABLE },
  { name: 'Investimento', color: '#14b8a6', type: CategoryType.INVESTMENT },
  { name: 'Outros', color: '#94a3b8', type: CategoryType.VARIABLE },
];

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(Group)
    private readonly groupRepository: Repository<Group>,
    @InjectRepository(GroupMember)
    private readonly memberRepository: Repository<GroupMember>,
    @InjectRepository(GroupInvite)
    private readonly inviteRepository: Repository<GroupInvite>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(userId: string, dto: CreateGroupDto): Promise<Group> {
    const group = this.groupRepository.create({ name: dto.name, ownerId: userId });
    await this.groupRepository.save(group);

    await this.memberRepository.save(
      this.memberRepository.create({ groupId: group.id, userId, role: GroupRole.OWNER }),
    );

    const categories = DEFAULT_CATEGORIES.map((c) =>
      this.categoryRepository.create({ ...c, groupId: group.id, isDefault: true }),
    );
    await this.categoryRepository.save(categories);

    return this.findOneOrFail(group.id, userId);
  }

  async findAllByUser(userId: string): Promise<Group[]> {
    return this.groupRepository
      .createQueryBuilder('group')
      .innerJoin('group.members', 'member', 'member.user_id = :userId', { userId })
      .leftJoinAndSelect('group.members', 'allMembers')
      .leftJoinAndSelect('allMembers.user', 'memberUser')
      .orderBy('group.created_at', 'ASC')
      .getMany();
  }

  async findOneOrFail(groupId: string, userId: string): Promise<Group> {
    const group = await this.groupRepository
      .createQueryBuilder('group')
      .innerJoin('group.members', 'myMember', 'myMember.user_id = :userId', { userId })
      .leftJoinAndSelect('group.members', 'allMembers')
      .leftJoinAndSelect('allMembers.user', 'memberUser')
      .where('group.id = :groupId', { groupId })
      .getOne();

    if (!group) throw new NotFoundException('Grupo não encontrado');
    return group;
  }

  async update(groupId: string, userId: string, dto: UpdateGroupDto): Promise<Group> {
    await this.ensureOwner(groupId, userId);
    await this.groupRepository.update(groupId, dto);
    return this.findOneOrFail(groupId, userId);
  }

  async remove(groupId: string, userId: string): Promise<void> {
    await this.ensureOwner(groupId, userId);
    await this.groupRepository.delete(groupId);
  }

  async createInvite(groupId: string, userId: string, dto: InviteMemberDto) {
    await this.ensureMember(groupId, userId);

    const token = randomBytes(24).toString('hex');
    const expirationDays = parseInt(process.env.INVITE_TOKEN_EXPIRATION_DAYS ?? '7');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expirationDays);

    const invite = this.inviteRepository.create({
      groupId,
      token,
      email: dto.email ?? null,
      createdById: userId,
      expiresAt,
    });
    await this.inviteRepository.save(invite);

    const baseUrl = process.env.INVITE_LINK_BASE_URL ?? 'http://localhost:3000';
    return {
      token,
      link: `${baseUrl}/invite/${token}`,
      expiresAt,
    };
  }

  async getInviteInfo(token: string) {
    const invite = await this.inviteRepository.findOne({
      where: { token },
      relations: ['group'],
    });
    if (!invite) throw new NotFoundException('Convite não encontrado');
    if (!invite.isValid) throw new ForbiddenException('Convite expirado ou já utilizado');

    return {
      token: invite.token,
      groupId: invite.groupId,
      groupName: invite.group.name,
      expiresAt: invite.expiresAt,
    };
  }

  async acceptInvite(token: string, userId: string): Promise<Group> {
    const invite = await this.inviteRepository.findOne({
      where: { token },
      relations: ['group'],
    });
    if (!invite) throw new NotFoundException('Convite não encontrado');
    if (!invite.isValid) throw new ForbiddenException('Convite expirado ou já utilizado');

    const alreadyMember = await this.memberRepository.findOne({
      where: { groupId: invite.groupId, userId },
    });
    if (alreadyMember) throw new ConflictException('Você já é membro deste grupo');

    await this.memberRepository.save(
      this.memberRepository.create({ groupId: invite.groupId, userId, role: GroupRole.MEMBER }),
    );

    await this.inviteRepository.update(invite.id, { usedAt: new Date(), usedById: userId });

    return this.findOneOrFail(invite.groupId, userId);
  }

  async removeMember(groupId: string, ownerId: string, targetUserId: string): Promise<void> {
    await this.ensureOwner(groupId, ownerId);
    if (ownerId === targetUserId) {
      throw new ForbiddenException('O owner não pode se remover do grupo');
    }
    const member = await this.memberRepository.findOne({ where: { groupId, userId: targetUserId } });
    if (!member) throw new NotFoundException('Membro não encontrado');
    await this.memberRepository.delete(member.id);
  }

  private async ensureMember(groupId: string, userId: string): Promise<GroupMember> {
    const member = await this.memberRepository.findOne({ where: { groupId, userId } });
    if (!member) throw new ForbiddenException('Você não é membro deste grupo');
    return member;
  }

  private async ensureOwner(groupId: string, userId: string): Promise<void> {
    const member = await this.ensureMember(groupId, userId);
    if (member.role !== GroupRole.OWNER) {
      throw new ForbiddenException('Apenas o owner pode realizar esta ação');
    }
  }
}
