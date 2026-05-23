import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsHexColor, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { CategoryType } from '../../../../../database/pgsql/entities/category.entity';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Streaming' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @ApiPropertyOptional({ example: '#6366f1' })
  @IsOptional()
  @IsHexColor()
  color?: string;

  @ApiProperty({ enum: CategoryType, default: CategoryType.VARIABLE })
  @IsEnum(CategoryType)
  type: CategoryType;
}
