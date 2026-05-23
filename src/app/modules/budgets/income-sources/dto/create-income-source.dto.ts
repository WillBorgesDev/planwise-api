import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID, MaxLength } from 'class-validator';
import { IncomeType } from '../../../../../database/pgsql/entities/income-source.entity';

export class CreateIncomeSourceDto {
  @ApiProperty({ example: 'Salário Wilker' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: 8000.0 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ enum: IncomeType, default: IncomeType.FIXED })
  @IsEnum(IncomeType)
  type: IncomeType;

  @ApiPropertyOptional({ description: 'ID do usuário contribuinte (membro do grupo)', example: 'uuid' })
  @IsOptional()
  @IsUUID()
  contributorId?: string;
}
