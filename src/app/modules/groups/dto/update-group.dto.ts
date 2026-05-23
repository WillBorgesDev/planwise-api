import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateGroupDto {
  @ApiPropertyOptional({ example: 'Casa Borges' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;
}
