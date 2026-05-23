import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsUUID, Max, Min } from 'class-validator';

export class CopyBudgetDto {
  @ApiProperty({ description: 'ID do orçamento de origem (mês anterior)' })
  @IsUUID()
  sourceBudgetId: string;

  @ApiProperty({ example: 2026 })
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiProperty({ example: 7, description: 'Mês de destino (1–12)' })
  @IsInt()
  @Min(1)
  @Max(12)
  month: number;
}
