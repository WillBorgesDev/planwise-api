import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Group } from '../../../database/pgsql/entities/group.entity';
import { GroupMember } from '../../../database/pgsql/entities/group-member.entity';
import { GroupInvite } from '../../../database/pgsql/entities/group-invite.entity';
import { User } from '../../../database/pgsql/entities/user.entity';
import { Category } from '../../../database/pgsql/entities/category.entity';
import { GroupsService } from './groups.service';
import { GroupsController } from './groups.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Group, GroupMember, GroupInvite, User, Category])],
  controllers: [GroupsController],
  providers: [GroupsService],
  exports: [GroupsService],
})
export class GroupsModule {}
