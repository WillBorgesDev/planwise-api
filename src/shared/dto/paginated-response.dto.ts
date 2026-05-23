import { ApiProperty } from '@nestjs/swagger';
import { Type } from '@nestjs/common';

/**
 * Cria dinamicamente um DTO de resposta paginada baseado no tipo de item informado.
 * Exemplo: ApiOkResponse({ type: PaginatedResponseDto(Bank) })
 */
export function PaginatedResponseDto<T>(itemDto: Type<T>) {
  class PaginatedResponseDtoClass {
    @ApiProperty({ type: [itemDto] })
    items: T[];

    @ApiProperty({
      example: {
        totalItems: 100,
        itemCount: 10,
        itemsPerPage: 10,
        totalPages: 10,
        currentPage: 1,
      },
    })
    meta: {
      totalItems: number;
      itemCount: number;
      itemsPerPage: number;
      totalPages: number;
      currentPage: number;
    };
  }

  // Dá um nome dinâmico à classe para o Swagger mostrar corretamente
  Object.defineProperty(PaginatedResponseDtoClass, 'name', {
    value: `Paginated${itemDto.name}ResponseDto`,
  });

  return PaginatedResponseDtoClass;
}
