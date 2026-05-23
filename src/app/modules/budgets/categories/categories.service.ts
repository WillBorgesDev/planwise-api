import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Category } from '../../../../database/pgsql/entities/category.entity';
import { GroupMember } from '../../../../database/pgsql/entities/group-member.entity';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(GroupMember)
    private readonly memberRepository: Repository<GroupMember>,
  ) {}

  async findAll(groupId: string, userId: string): Promise<Category[]> {
    await this.ensureMember(groupId, userId);
    return this.categoryRepository.find({
      where: { groupId },
      order: { name: 'ASC' },
    });
  }

  async create(groupId: string, userId: string, dto: CreateCategoryDto): Promise<Category> {
    await this.ensureMember(groupId, userId);
    const category = this.categoryRepository.create({
      groupId,
      name: dto.name,
      color: dto.color ?? '#94a3b8',
      type: dto.type,
    });
    return this.categoryRepository.save(category);
  }

  async update(id: string, groupId: string, userId: string, dto: Partial<CreateCategoryDto>): Promise<Category> {
    await this.ensureMember(groupId, userId);
    const category = await this.categoryRepository.findOne({ where: { id, groupId } });
    if (!category) throw new NotFoundException('Categoria não encontrada');
    Object.assign(category, dto);
    return this.categoryRepository.save(category);
  }

  async remove(id: string, groupId: string, userId: string): Promise<void> {
    await this.ensureMember(groupId, userId);
    const category = await this.categoryRepository.findOne({ where: { id, groupId } });
    if (!category) throw new NotFoundException('Categoria não encontrada');
    await this.categoryRepository.delete(id);
  }

  private async ensureMember(groupId: string, userId: string): Promise<void> {
    const member = await this.memberRepository.findOne({ where: { groupId, userId } });
    if (!member) throw new NotFoundException('Grupo não encontrado ou sem permissão');
  }
}
