import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional } from 'class-validator';

export class InviteMemberDto {
  @ApiPropertyOptional({
    example: 'thays@email.com',
    description: 'Email opcional — apenas para referência. O convite sempre é por link.',
  })
  @IsOptional()
  @IsEmail()
  email?: string;
}
